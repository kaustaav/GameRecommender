import os
from dotenv import load_dotenv

# Load `.env` from backend folder before starting
load_dotenv()

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Any, List
import json

from graph import graph
from igdb import igdb_client

app = FastAPI()

# Allow frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "ok"}

@app.get("/api/search")
async def search_proxy(query: str):
    """Proxy for IGDB searches to keep API key hidden on the backend."""
    if not query:
        return []
    results = await igdb_client.search_games(query)
    return results

@app.websocket("/ws/recommend")
async def recommend_ws(websocket: WebSocket):
    await websocket.accept()
    
    try:
        while True:
            # We expect the client to send a JSON payload with the current state (liked, disliked, chat)
            data_str = await websocket.receive_text()
            try:
                data = json.loads(data_str)
            except json.JSONDecodeError:
                await websocket.send_text(json.dumps({"error": "Invalid format. Expected JSON."}))
                continue
                
            # data could contain liked_games, disliked_games, chat_context, conversation_history
            initial_state = {
                "liked_games": data.get("liked_games", []),
                "disliked_games": data.get("disliked_games", []),
                "chat_context": data.get("chat_context", ""),
                "conversation_history": data.get("conversation_history", [])
            }
            
            # Run the LangGraph computation
            config = {"configurable": {"websocket": websocket}}
            
            # Signal the client we are starting the stream
            await websocket.send_text(json.dumps({"event": "START_STREAM"}))
            
            try:
                output = await graph.ainvoke(initial_state, config=config)
                # Graph computation done, the ranker_and_reasoner node should have streamed the LLM chunks directly.
                # Now we send the final END event so the client knows we've finished streaming
                await websocket.send_text(json.dumps({"event": "END_STREAM", "results": output.get("recommendations", [])}))
            except Exception as e:
                import traceback
                traceback.print_exc()
                await websocket.send_text(json.dumps({"event": "ERROR", "message": str(e)}))
                
    except WebSocketDisconnect:
        print("Frontend WebSocket disconnected")
