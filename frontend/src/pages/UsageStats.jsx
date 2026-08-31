import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { getBrandInfo } from '../utils/brandIcons';
import { motion } from 'framer-motion';

export default function UsageStats() {
  const [usageData, setUsageData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAllAnalytics = async () => {
      try {
        setIsLoading(true);
        const response = await api.get('/analytics/all-usage');
        setUsageData(response.data);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch batch analytics data:', err);
        setError(err.response?.data?.error || 'Failed to load usage data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllAnalytics();
  }, []);

  const formatUsage = (seconds) => {
    if (seconds == null || seconds === 0) return 'No usage';
    if (seconds < 60) return '< 1m';
    
    const totalMinutes = Math.floor(seconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    if (hours === 0) return `${minutes}m`;
    return `${hours}h ${minutes}m`;
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-6 glass-card border border-bg-border rounded-xl animate-pulse">
              <div className="h-10 w-10 bg-bg-raised rounded-xl mb-4"></div>
              <div className="h-6 w-32 bg-bg-raised rounded mb-4"></div>
              <div className="flex justify-between mt-6">
                <div className="h-10 w-24 bg-bg-raised rounded"></div>
                <div className="h-10 w-24 bg-bg-raised rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="p-6 bg-red-glow border border-red/20 rounded-[2rem] text-red font-semibold">
          <p>Error: {error}</p>
        </div>
      </div>
    );
  }

  if (usageData.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="text-center py-16 glass-card border border-dashed border-bg-border rounded-[2rem]">
          <h3 className="text-2xl font-bold font-heading text-text-1 mb-2">No usage tracked yet</h3>
          <p className="text-text-3 font-semibold">Make sure your desktop agent is running to log your app usage.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
      <div className="mb-8">
        <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-text-1 tracking-tighter mb-2">
          Usage Stats
        </h1>
        <p className="text-text-3 font-semibold uppercase tracking-widest text-xs md:text-sm">
          How you actually use your subscriptions
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {usageData.map((sub, idx) => {
          const brand = getBrandInfo(sub.name);
          return (
            <motion.div 
              key={sub.subscription_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`p-6 rounded-[2rem] border flex flex-col justify-between transition-all group ${
                sub.is_zombie_risk 
                  ? 'zombie-card' 
                  : 'glass-card hover:border-brand/50'
              }`}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-[14px] flex items-center justify-center text-2xl font-bold shadow-sm"
                    style={{ backgroundColor: `${brand.color}20`, color: brand.color, border: `1px solid ${brand.color}40` }}
                  >
                    {brand.emoji}
                  </div>
                  <h3 className="text-xl font-bold font-heading text-text-1">
                    {sub.name}
                  </h3>
                </div>
                
                {sub.is_zombie_risk ? (
                  <span className="px-3 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase bg-red-glow text-red border border-red/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                    🚨 ZOMBIE
                  </span>
                ) : (
                  <span className="px-3 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase bg-brand-glow text-brand border border-brand/30">
                    👍 GOOD
                  </span>
                )}
              </div>

              <div className="flex justify-between items-end bg-bg-raised/40 p-4 rounded-[14px]">
                <div>
                  <p className="text-[10px] text-text-3 font-bold uppercase tracking-widest mb-1">
                    Total Usage
                  </p>
                  <p className="text-lg font-extrabold font-heading text-text-1 tracking-tight">
                    {formatUsage(sub.total_usage_seconds)}
                  </p>
                </div>
                
                <div className="text-right">
                  <p className="text-[10px] text-text-3 font-bold uppercase tracking-widest mb-1">
                    Cost Per Hour
                  </p>
                  <p className={`text-xl font-extrabold font-heading tracking-tight ${
                    sub.total_usage_seconds > 0 && sub.total_usage_seconds < 900 ? 'text-text-3 text-sm font-sans' : ''} ${
                    sub.total_usage_seconds >= 900 ? (sub.is_zombie_risk ? 'text-red' : 'text-brand') : ''}`
                  }>
                    {!sub.total_usage_seconds || sub.total_usage_seconds === 0
                      ? 'No usage data'
                      : sub.total_usage_seconds < 900
                      ? 'Not enough data yet'
                      : `₹${Number(sub.cost_per_hour || 0).toFixed(2)}`}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
