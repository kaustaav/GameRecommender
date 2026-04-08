from typing import TypedDict, List, Dict, Any

class GraphState(TypedDict):
    liked_games: List[str]
    disliked_games: List[str]
    chat_context: str
    taste_profile: Dict[str, Any]
    candidates: List[Dict[str, Any]]
    recommendations: List[Dict[str, Any]]
    conversation_history: List[Dict[str, str]]
