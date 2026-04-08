from langgraph.graph import StateGraph, START, END
from state import GraphState
from nodes import input_parser, profile_builder, game_fetcher, ranker_and_reasoner

# Build the Graph
builder = StateGraph(GraphState)

builder.add_node("input_parser", input_parser)
builder.add_node("profile_builder", profile_builder)
builder.add_node("game_fetcher", game_fetcher)
builder.add_node("ranker_and_reasoner", ranker_and_reasoner)

builder.add_edge(START, "input_parser")
builder.add_edge("input_parser", "profile_builder")
builder.add_edge("profile_builder", "game_fetcher")
builder.add_edge("game_fetcher", "ranker_and_reasoner")
builder.add_edge("ranker_and_reasoner", END)

graph = builder.compile()
