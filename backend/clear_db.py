import asyncio
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.database import async_session
from backend.models import DetectedSubscription
from sqlalchemy import delete

async def clear():
    async with async_session() as db:
        await db.execute(delete(DetectedSubscription))
        await db.commit()

asyncio.run(clear())
