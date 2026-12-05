from mylife_agent.app import app
from mylife_agent.domain.task import Task
from mylife_agent.service import task_service


@app.tool()
def create_task_tool(title: str, description: str) -> str:
    """Use this when user wants to create a task"""
    return task_service.create_task(Task(title=title, description=description))
