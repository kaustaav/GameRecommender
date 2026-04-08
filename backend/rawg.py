import os
import httpx
from typing import List, Dict, Any

RAWG_API_KEY = os.getenv("RAWG_API_KEY")
BASE_URL = "https://api.rawg.io/api"

async def fetch_games_by_genres(genres: List[str], count: int = 50) -> List[Dict[str, Any]]:
    if not RAWG_API_KEY:
        return []
    
    genres_str = ",".join(g.lower() for g in genres)
    
    url = f"{BASE_URL}/games"
    params = {
        "key": RAWG_API_KEY,
        "page_size": count,
        "ordering": "-rating",
        "platforms": "18,187,16", # PlayStation 4, PlayStation 5, PlayStation 3
    }
    # RAWG genre slugs expect specific formats. We will just pass them as a search token for better matching if genre mapping fails or just rely on search.
    # To keep it robust, let's use search with the genres combined if genres_str is not empty
    if genres:
        params["search"] = " ".join(genres)
        params["search_exact"] = "false"
        
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            return data.get("results", [])
        except httpx.HTTPError:
            return []

async def search_rawg_games(query: str, page_size: int = 10) -> List[Dict[str, Any]]:
    if not RAWG_API_KEY:
        return []
    
    url = f"{BASE_URL}/games"
    params = {
        "key": RAWG_API_KEY,
        "search": query,
        "page_size": page_size,
    }
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            return data.get("results", [])
        except httpx.HTTPError:
            return []
