from mylife_agent.app import app
from mylife_agent.service.memory_service import search_memory


@app.tool()
def search_my_memory(query: str) -> str:
    """Search everything the user has told the agent before.

    Use it for questions about the user's preferences, interests and facts,
    past events and achievements, routines, or anything they said earlier.
    Pass the user's question as the query.
    """
    return search_memory(query)
