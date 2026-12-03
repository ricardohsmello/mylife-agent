from mylife_agent.app import app

@app.tool()
def get_personal_tasks():
    """Get the user's personal task"""
    return ["Ir a academia", "Pagar Financiamento"]

@app.tool()
def get_work_tasks():
    """Get the user's professional tasks."""
    return ["Preparar palestra", "Revisar artigo"]