from langgraph.graph import StateGraph, START
from langgraph.prebuilt import ToolNode

from state import AgentState
from routing import route_decision
from nodes.agent_router import llm_router_node
from tools.activities import get_personal_tasks, get_work_tasks

tool_node = ToolNode([
    get_personal_tasks,
    get_work_tasks
])

graph = StateGraph(AgentState)

graph.add_node("agent", llm_router_node)
graph.add_node("tools", tool_node)

graph.add_edge(START, "agent")
graph.add_conditional_edges("agent", route_decision)
graph.add_edge("tools", "agent")

app = graph.compile()

result = app.invoke({
    "messages": [
        ("user", "Quais são minhas tarefas de tran?")
    ]
})

print(result["messages"][-1].content)