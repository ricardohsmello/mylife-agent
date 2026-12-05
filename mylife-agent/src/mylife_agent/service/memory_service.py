from mylife_agent.app import app


def search_memory(query: str) -> str:
    """Search for relevant memories about the user."""

    ctx = app.memory.build_context(
        query=query,
        enabled_sources={
            "semantic",
            "episodic",
            "procedural",
            "taxonomic",
        },
        max_tokens=2000,
    )

    return ctx.formatted_context or ""
