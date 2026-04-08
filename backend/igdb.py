import os
import httpx
from typing import List, Dict, Any, Optional

IGDB_CLIENT_ID = os.getenv("IGDB_CLIENT_ID")
IGDB_CLIENT_SECRET = os.getenv("IGDB_CLIENT_SECRET")
IGDB_BASE_URL = "https://api.igdb.com/v4"

class IGDBClient:
    def __init__(self):
        self.access_token: Optional[str] = None

    async def get_access_token(self) -> Optional[str]:
        if self.access_token:
            return self.access_token

        if not IGDB_CLIENT_ID or not IGDB_CLIENT_SECRET:
            return None

        url = f"https://id.twitch.tv/oauth2/token?client_id={IGDB_CLIENT_ID}&client_secret={IGDB_CLIENT_SECRET}&grant_type=client_credentials"
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(url)
                response.raise_for_status()
                data = response.json()
                self.access_token = data.get("access_token")
                return self.access_token
            except httpx.HTTPError:
                return None

    async def enrich_games_metadata(self, game_names: List[str]) -> Dict[str, Dict[str, Any]]:
        token = await self.get_access_token()
        if not token or not game_names:
            return {}

        headers = {
            "Client-ID": IGDB_CLIENT_ID,
            "Authorization": f"Bearer {token}"
        }

        # Build query for exact or similar names
        # IGDB uses a custom querying syntax
        names_str = ",".join(f'"{name}"' for name in game_names)
        query = f"""
        fields name, themes.name, game_modes.name, franchises.name;
        where name = ({names_str});
        limit 50;
        """

        url = f"{IGDB_BASE_URL}/games"
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(url, headers=headers, data=query)
                response.raise_for_status()
                games = response.json()
                
                # Map back by name
                result = {}
                for game in games:
                    themes = [t.get("name") for t in game.get("themes", [])]
                    modes = [m.get("name") for m in game.get("game_modes", [])]
                    franchises = [f.get("name") for f in game.get("franchises", [])]
                    
                    result[game["name"]] = {
                        "themes": themes,
                        "game_modes": modes,
                        "franchises": franchises
                    }
                return result
            except httpx.HTTPError:
                return {}

    async def search_games(self, query: str) -> List[Dict[str, Any]]:
        token = await self.get_access_token()
        if not token or not query: return []
        
        headers = {
            "Client-ID": IGDB_CLIENT_ID,
            "Authorization": f"Bearer {token}"
        }
        
        q = f"""
        search "{query}";
        fields name, cover.url, total_rating, genres.name;
        where platforms = (48, 167, 9);
        limit 10;
        """
        
        url = f"{IGDB_BASE_URL}/games"
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(url, headers=headers, data=q)
                response.raise_for_status()
                games = response.json()
                
                results = []
                for g in games:
                    cover_url = g.get("cover", {}).get("url", "")
                    if cover_url and cover_url.startswith("//"):
                        cover_url = "https:" + cover_url.replace("t_thumb", "t_cover_big")
                        
                    results.append({
                        "id": g.get("id"),
                        "name": g.get("name"),
                        "background_image": cover_url,
                        "rating": round(g.get("total_rating", 0.0) / 20.0, 1) if g.get("total_rating") else 0,
                        "genres": [gen.get("name") for gen in g.get("genres", [])]
                    })
                return results
            except Exception:
                return []

    async def fetch_candidates(self, genres: List[str]) -> List[Dict[str, Any]]:
        token = await self.get_access_token()
        if not token: return []
        
        headers = {
            "Client-ID": IGDB_CLIENT_ID,
            "Authorization": f"Bearer {token}"
        }
        
        q = """
        fields name, cover.url, total_rating, genres.name, themes.name, game_modes.name, franchises.name, platforms.name;
        where platforms = (48, 167, 9) & total_rating >= 80;
        sort total_rating desc;
        limit 50;
        """
        
        if genres:
            search_term = " ".join(genres)
            q = f"""
            search "{search_term}";
            fields name, cover.url, total_rating, genres.name, themes.name, game_modes.name, franchises.name, platforms.name;
            where platforms = (48, 167, 9);
            limit 50;
            """
            
        url = f"{IGDB_BASE_URL}/games"
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(url, headers=headers, data=q)
                response.raise_for_status()
                data = response.json()
                
                results = []
                for g in data:
                    cover_url = g.get("cover", {}).get("url", "")
                    if cover_url and cover_url.startswith("//"):
                        cover_url = "https:" + cover_url.replace("t_thumb", "t_cover_big")
                        
                    results.append({
                        "id": g.get("id", g.get("name")),
                        "name": g.get("name"),
                        "background_image": cover_url,
                        "rating": round(g.get("total_rating", 0.0) / 20.0, 1) if g.get("total_rating") else 0,
                        "genres": [gen.get("name") for gen in g.get("genres", [])],
                        "igdb_themes": [t.get("name") for t in g.get("themes", [])],
                        "igdb_modes": [m.get("name") for m in g.get("game_modes", [])],
                        "igdb_franchises": [f.get("name") for f in g.get("franchises", [])],
                        "platforms": [p.get("name") for p in g.get("platforms", [])]
                    })
                return results
            except Exception:
                return []

igdb_client = IGDBClient()
