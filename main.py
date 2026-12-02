
from langgraph.graph import StateGraph, START, END
from state import AgentState
from routing import route_decision

from nodes.starter import starter_node
from nodes.personal import personal_node
from nodes.work import work_node
from nodes.llm_router import llm_router_node

graph = StateGraph(AgentState)

graph.add_node("greetings", starter_node)
graph.add_node("llm", llm_router_node)
graph.add_node("personal", personal_node)
graph.add_node("work", work_node)


graph.add_edge(START, "greetings")
graph.add_edge("greetings", "llm")
graph.add_conditional_edges("llm", route_decision)
graph.add_edge("personal", END)
graph.add_edge("work", END)

app = graph.compile()

print(app.invoke({"question": "Quais tarefas tenho de personal?"}))