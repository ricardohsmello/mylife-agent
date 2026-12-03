from mylife_agent.state import AgentState


def make_llm_router_node(llm, tools):
    llm_with_tools = llm.bind_tools(tools)

    def llm_router_node(state: AgentState):
        response = llm_with_tools.invoke(state["messages"])
        return {"messages": [response]}

    return llm_router_node
