from mylife_agent.state import AgentState
from langgraph.graph import END

def route_decision(state: AgentState):
    last_message = state["messages"][-1]

    if last_message.tool_calls:
        return "tools"

    return END