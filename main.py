
from langgraph.graph import StateGraph, START, END
from state import AgentState
from routing import route_decision

from nodes.starter import starter_node
from nodes.personal import get_personal_node
from nodes.work import get_work_node


graph = StateGraph(AgentState)

graph.add_node("greetings", starter_node)
graph.add_node("personal", get_personal_node)
graph.add_node("work", get_work_node)

graph.add_edge(START, "greetings")
graph.add_conditional_edges("greetings", route_decision)
graph.add_edge("personal", END)
graph.add_edge("work", END)

app = graph.compile()

print(app.invoke({"category": "personal"}))