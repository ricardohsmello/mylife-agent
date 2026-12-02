from langchain_core.tools import tool

@tool
def get_personal_tasks():
    """Get the user's personal task"""
    return ["Ir a academia", "Pagar Financiamento"]

@tool
def get_work_tasks():
    """Get the user's professional tasks."""
    return ["Preparar palestra", "Revisar artigo"]