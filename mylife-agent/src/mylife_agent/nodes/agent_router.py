from langchain_core.messages import SystemMessage

from mylife_agent.prompts import SYSTEM_PROMPT
from mylife_agent.service.task_service import today
from mylife_agent.state import AgentState


def make_llm_router_node(llm, tools):
    llm_with_tools = llm.bind_tools(tools)

    def llm_router_node(state: AgentState):
        now = today()
        system_message = SystemMessage(
            content=f"{SYSTEM_PROMPT}\nToday is {now.isoformat()} ({now.strftime('%A')})."
        )
        response = llm_with_tools.invoke([system_message, *state["messages"]])
        return {"messages": [response]}

    return llm_router_node
