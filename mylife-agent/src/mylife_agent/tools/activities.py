from mylife_agent.app import app
from mylife_agent.my_memory import search_semantic_memory


@app.tool()
def search_my_memory(query: str):
    """Search the user's long-term memory by meaning.

    Use this for questions about the user's preferences, interests, facts or
    things they like, e.g. "what do I like to do?".
    """
    
    return search_semantic_memory(query)
