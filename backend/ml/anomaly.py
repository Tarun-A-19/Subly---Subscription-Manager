import asyncio
from concurrent.futures import ProcessPoolExecutor
from typing import List, Dict, Any
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest

def _run_isolation_forest(data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Synchronous ML heavy-lifting process.
    Expected data structure list of dicts: 
    [{'id': sub_id, 'price': float, 'duration_seconds': sum_of_duration, 'session_count': num_sessions}]
    """
    if not data or len(data) < 2:
        return []

    # Features: price, duration_seconds, session_count
    df = pd.DataFrame(data)
    
    # We want to identify the anomalous cases where Price is high but duration/sessions are low.
    # Standard IsolationForest will just find statistical outliers.
    # We will engineer a feature: cost_per_second if duration > 0 else a high max penalty
    df['duration_seconds'] = df['duration_seconds'].fillna(0)
    df['session_count'] = df['session_count'].fillna(0)
    
    # Compute base metrics
    features = df[['price', 'duration_seconds', 'session_count']].copy()
    
    # IsolationForest (contamination set to max 0.2 to flag up to 20% as zombies if extreme outlier)
    clf = IsolationForest(n_estimators=100, contamination=0.2, random_state=42)
    clf.fit(features)
    
    df['anomaly'] = clf.predict(features)
    df['score'] = clf.decision_function(features)
    
    # We consider a Zombie where anomaly == -1 AND (duration is lower than median, or session count is low)
    # Since Isolation Forest just finds outliers, we want to isolate "bad" outliers (high price, low usage)
    median_duration = df['duration_seconds'].median()
    median_price = df['price'].median()
    
    zombies = []
    for _, row in df.iterrows():
        if row['anomaly'] == -1:
            # It's an outlier. Is it a zombie?
            # E.g. high price, low usage
            if row['duration_seconds'] <= median_duration and row['price'] >= median_price * 0.5:
                confidence = float(max(0.0, -row['score'])) # score is negative for anomalies
                zombies.append({
                    "subscription_id": int(row['id']),
                    "is_zombie": True,
                    "confidence": confidence
                })
    return zombies

# Global executor for the process pool
executor = ProcessPoolExecutor(max_workers=2)

async def detect_zombies(data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Runs the Isolation Forest anomaly detection asynchronously.
    """
    loop = asyncio.get_running_loop()
    zombies = await loop.run_in_executor(executor, _run_isolation_forest, data)
    return zombies
