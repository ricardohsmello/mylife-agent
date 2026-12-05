from mylife_agent.app import app
from mylife_agent.domain.task import Task
from mylife_agent.service import task_service


@app.tool()
def create_task_tool(title: str, description: str) -> str:
    """Use this when user wants to create a task"""
    return task_service.create_task(Task(title=title, description=description))


@app.tool()
def list_tasks_tool(limit: int = 50) -> list[dict]:
    """Use this when the user wants to see or list their tasks"""
    return task_service.list_tasks(limit)


@app.tool()
def get_task_tool(task_id: str) -> dict | None:
    """Use this when the user wants the details of one task, given its id"""
    return task_service.get_task(task_id)
