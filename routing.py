from state import AgentState

def route_decision(state: AgentState):
    if state["category"] == "personal":
        return "personal"
    else:
        return "work"
