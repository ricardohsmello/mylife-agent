from typing import TypedDict

class AgentState(TypedDict):
    greeting: str
    question: str
    category: str
    tasks: list[str]   
