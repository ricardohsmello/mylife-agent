from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START
from langgraph.prebuilt import ToolNode

from mylife_agent.app import app
from mylife_agent.state import AgentState
from mylife_agent.routing import route_decision
from mylife_agent.nodes.agent_router import make_llm_router_node
from mylife_agent.tools.activities import get_personal_tasks, get_work_tasks  # registra as tools

@app.entrypoint
def build_agent():
    llm = app.llm(ChatOpenAI(model="gpt-4.1-mini"))
    tools = app.get_tools()

    graph = StateGraph(AgentState)
    graph.add_node("agent", make_llm_router_node(llm, tools))
    graph.add_node("tools", ToolNode(tools))
    graph.add_edge(START, "agent")
    graph.add_conditional_edges("agent", route_decision)
    graph.add_edge("tools", "agent")
    return graph.compile(checkpointer=app.checkpointer())

app.run()