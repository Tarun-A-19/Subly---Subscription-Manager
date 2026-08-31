from fastapi import APIRouter, Depends, HTTPException
import httpx
from typing import List, Optional
from pydantic import BaseModel
from backend.dependencies import get_current_user, get_db
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from backend.models import Subscription, User, ContentFeedback
from backend.config import settings

router = APIRouter(prefix="/api/v1/discover", tags=["discover"])

# Mapping of common subscription names to TMDB provider IDs
# (8 = Netflix, 119 = Amazon Prime, 337 = Disney+, 384 = HBO Max, 350 = Apple TV+)
PROVIDER_MAP = {
    "netflix": 8,
    "prime": 9,
    "amazon prime": 9,
    "disney": 337,
    "disney+": 337,
    "hbo": 1899,
    "max": 1899,
    "apple tv": 350,
    "appletv": 350,
    "hulu": 15
}

@router.get("/platforms")
async def get_platforms(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Subscription).filter(Subscription.user_id == user.id, Subscription.is_active == True))
    subs = result.scalars().all()
    
    platforms = []
    for sub in subs:
        name_lower = sub.name.lower()
        for key, pid in PROVIDER_MAP.items():
            if key in name_lower:
                if not any(p['provider_id'] == pid for p in platforms):
                    platforms.append({
                        "name": sub.name,
                        "provider_id": pid
                    })
                break
    return {"platforms": platforms}

@router.get("/trending/{provider_id}")
async def get_trending(provider_id: int, content_type: str = "movie"):
    if not settings.tmdb_api_key:
        return {"error": "TMDB_API_KEY is missing in .env"}
        
    url = f"https://api.themoviedb.org/3/discover/{content_type}?api_key={settings.tmdb_api_key}&with_watch_providers={provider_id}&watch_region=US&sort_by=popularity.desc"
    async with httpx.AsyncClient() as client:
        response = await client.get(url)
        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail="TMDB API error")
        return response.json()

@router.get("/details/{content_type}/{tmdb_id}")
async def get_details(content_type: str, tmdb_id: int):
    if not settings.tmdb_api_key:
        return {"error": "TMDB_API_KEY is missing"}
        
    url = f"https://api.themoviedb.org/3/{content_type}/{tmdb_id}?api_key={settings.tmdb_api_key}&append_to_response=videos"
    async with httpx.AsyncClient() as client:
        response = await client.get(url)
        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail="TMDB API error")
        data = response.json()
        
        # Try to find a YouTube trailer
        trailer_key = None
        if "videos" in data and "results" in data["videos"]:
            for v in data["videos"]["results"]:
                if v.get("site") == "YouTube" and v.get("type") == "Trailer":
                    trailer_key = v.get("key")
                    break
                    
        return {
            "details": data,
            "trailer_key": trailer_key
        }

class FeedbackCreate(BaseModel):
    tmdb_id: int
    rating: int

@router.post("/feedback")
async def add_feedback(feedback: FeedbackCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    fb = ContentFeedback(
        user_id=user.id,
        tmdb_id=feedback.tmdb_id,
        rating=feedback.rating
    )
    db.add(fb)
    await db.commit()
    return {"status": "success"}

@router.post("/recommendations")
async def get_recommendations(
    request: dict, 
    user: User = Depends(get_current_user), 
    db: AsyncSession = Depends(get_db)
):
    if not settings.tmdb_api_key:
        return {"error": "TMDB_API_KEY is missing"}
        
    genres = request.get("genres", [])
    provider_ids = request.get("provider_ids", [])
    
    if not provider_ids:
        return {"results": []}
        
    genre_str = ",".join(map(str, genres))
    provider_str = "|".join(map(str, provider_ids))
    
    url = f"https://api.themoviedb.org/3/discover/movie?api_key={settings.tmdb_api_key}&with_watch_providers={provider_str}&watch_region=US&sort_by=popularity.desc"
    
    if genre_str:
        url += f"&with_genres={genre_str}"
        
    async with httpx.AsyncClient() as client:
        response = await client.get(url)
        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail="TMDB API error")
            
        data = response.json()
        
        # Filter out movies the user has already rated negatively
        result = await db.execute(
            select(ContentFeedback).filter(ContentFeedback.user_id == user.id, ContentFeedback.rating < 0)
        )
        bad_feedback = result.scalars().all()
        bad_ids = {fb.tmdb_id for fb in bad_feedback}
        
        filtered_results = [m for m in data.get("results", []) if m["id"] not in bad_ids]
        
        return {"results": filtered_results}
