from state import AgentState
from langchain_openai import ChatOpenAI
from dotenv import load_dotenv

load_dotenv()
llm = ChatOpenAI(model="gpt-4.1-mini")

def llm_router_node(state: AgentState):
    prompt = f"""
        Classify the following question as personal or work
        Return only one word: personal or work
        Question: {state['question']}
    """

    response = llm.invoke(prompt)
    category = response.content.strip().lower()

    return { "category": category}