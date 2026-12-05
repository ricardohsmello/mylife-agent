from langchain_core.messages import SystemMessage

from mylife_agent.prompts import SYSTEM_PROMPT
from mylife_agent.state import AgentState


def make_llm_router_node(llm, tools):
    llm_with_tools = llm.bind_tools(tools)
    system_message = SystemMessage(content=SYSTEM_PROMPT)

    def llm_router_node(state: AgentState):
        response = llm_with_tools.invoke([system_message, *state["messages"]])
        return {"messages": [response]}

    return llm_router_node
