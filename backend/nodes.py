import json
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage
from langchain_core.runnables.config import RunnableConfig
from typing import Dict, Any
from state import GraphState
from prompts import PROFILE_PROMPT, RANKER_PROMPT
from igdb import igdb_client
import os
from openai import AsyncOpenAI
import traceback

llm = ChatOpenAI(model="gpt-4o-mini", model_kwargs={"response_format": {"type": "json_object"}})
openai_client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))

async def input_parser(state: GraphState) -> Dict[str, Any]:
    # This node just ensures the initial state is formatted correctly 
    # and maybe we can extract the history if needed.
    # In a real app we might parse semantic meaning from chat here.
    return {
        "liked_games": state.get("liked_games", []),
        "disliked_games": state.get("disliked_games", []),
        "chat_context": state.get("chat_context", "")
    }

async def profile_builder(state: GraphState) -> Dict[str, Any]:
    # Calls OpenAI (gpt-4o) with PROFILE_PROMPT
    liked_games = state.get("liked_games", [])
    disliked_games = state.get("disliked_games", [])
    chat_context = state.get("chat_context", "")
    conversation_history = state.get("conversation_history", [])

    user_content = f"Liked Games: {', '.join(liked_games)}\nDisliked Games: {', '.join(disliked_games)}\nUser Context: {chat_context}"

    messages = [SystemMessage(content=PROFILE_PROMPT)]
    
    # Add conversation history
    for msg in conversation_history:
        role = msg.get("role")
        content = msg.get("content")
        if role == "user":
            messages.append(HumanMessage(content=content))
        elif role == "assistant":
            # Note: in langchain, standard assistant messages are AIMessage, but for simplicity here
            from langchain_core.messages import AIMessage
            messages.append(AIMessage(content=content))
            
    messages.append(HumanMessage(content=user_content))
    
    response = await llm.ainvoke(messages)
    
    try:
        taste_profile = json.loads(response.content)
    except json.JSONDecodeError:
        taste_profile = {"error": "Failed to parse JSON"}

    return {"taste_profile": taste_profile}

async def game_fetcher(state: GraphState) -> Dict[str, Any]:
    # Uses taste_profile to query IGDB bypassing RAWG
    taste_profile = state.get("taste_profile", {})
    genres = taste_profile.get("genres", [])
    
    # Fetch directly using IGDB
    raw_candidates = await igdb_client.fetch_candidates(genres)
    
    # Exclude liked/disliked
    exclude_list = set(g.lower() for g in state.get("liked_games", []) + state.get("disliked_games", []))
    filtered_candidates = [g for g in raw_candidates if g.get("name", "").lower() not in exclude_list]
    
    # Take top 20
    candidates = filtered_candidates[:20]
        
    return {"candidates": candidates}

async def ranker_and_reasoner(state: GraphState, config: RunnableConfig) -> Dict[str, Any]:
    # Check if we have standard config websocket passed
    websocket = config.get("configurable", {}).get("websocket")
    
    taste_profile = state.get("taste_profile", {})
    candidates = state.get("candidates", [])
    
    user_content = json.dumps({
        "taste_profile": taste_profile,
        "candidates": candidates
    })
    
    messages = [
        {"role": "system", "content": RANKER_PROMPT},
        {"role": "user", "content": user_content}
    ]
    
    try:
        response = await openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=messages,
            stream=True
        )
        
        full_response = ""
        async for chunk in response:
            if len(chunk.choices) > 0:
                delta = chunk.choices[0].delta.content
                if delta:
                    full_response += delta
                    if websocket:
                        try:
                            # Send the chunk explicitly to be streamed
                            await websocket.send_text(delta)
                        except Exception as e:
                            print(f"Error sending websocket message: {e}")
                            
        try:
            # Try to parse the json response if we need it in state
            # Usually LLM might include markdown fences even when told not to, so just strip them here safely if present
            cleaned = full_response.strip()
            # Failsafe extract json block if there's markdown
            if "```json" in cleaned:
                cleaned = cleaned.split("```json")[-1].split("```")[0].strip()
            elif "```" in cleaned:
                cleaned = cleaned.split("```")[-1].split("```")[0].strip()
                
            data = json.loads(cleaned)
            # Accommodate both list array and wrapped object depending on what the LLM generated previously
            if isinstance(data, dict):
                recommendations = data.get("recommendations", [])
            else:
                recommendations = data if isinstance(data, list) else []
        except Exception as e:
            print(f"JSON Parse Error: {e}")
            print(f"Raw String Generated Was:\n{full_response}")
            recommendations = []
            
        # Attach images from candidates
        candidates = state.get("candidates", [])
        img_map = {c.get("name", "").lower(): c.get("background_image") for c in candidates if c.get("background_image")}
        for rec in recommendations:
            if not isinstance(rec, dict): continue
            title = rec.get("title", "").lower()
            matched_img = img_map.get(title)
            if not matched_img:
                for k, v in img_map.items():
                    if k and (k in title or title in k):
                        matched_img = v
                        break
            rec["background_image"] = matched_img
            
        return {"recommendations": recommendations}
    except Exception as e:
        traceback.print_exc()
        return {"recommendations": []}
