import json

from mylife_agent.app import app


def _json_safe(value):
    """Return value as plain JSON types.

    Tool results must survive the Orchestration Engine round trip, so they
    have to be JSON-serializable. The chunk content can carry values such as
    datetime (the cause of "Failed to prepare OE result settlement"); default=str
    turns those into strings.
    """
    return json.loads(json.dumps(value, default=str))


def search_semantic_memory(query: str, top_k: int = 5):
    chunks = app.memory.search_semantic(query=query, top_k=top_k)
    return [_json_safe(chunk.content) for chunk in chunks]
