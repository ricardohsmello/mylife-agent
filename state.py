from typing import TypedDict

class AgentState(TypedDict):
    category: str
    tasks: list[str]
    greeting: str
