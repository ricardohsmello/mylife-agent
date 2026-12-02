from state import AgentState
from langchain_openai import ChatOpenAI
from dotenv import load_dotenv
from tools.activities import get_work_tasks, get_personal_tasks

load_dotenv()

llm = ChatOpenAI(model="gpt-4.1-mini")

llm_with_tools = llm.bind_tools([
    get_personal_tasks,
    get_work_tasks
])

def llm_router_node(state: AgentState):
    response = llm_with_tools.invoke(state["messages"])

    return {"messages": [response]}

