from mylife_agent.app import app


def search_semantic_memory(query: str, top_k: int = 5):
    print("[MEMORY] Starting search", flush=True)

    chunks = app.memory.search_semantic(query=query, top_k=top_k)
  
    result = [chunk.content for chunk in chunks]

    print("[MEMORY] Returning result", flush=True)

    return result
