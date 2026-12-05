from mylife_agent.app import app
from mylife_agent.domain.task import Task
from mylife_agent.service import task_service


@app.tool()
def create_task_tool(
    title: str,
    description: str,
    due_date: str | None = None,
    due_in_days: int = 1,
) -> str:
    """Use this to create a task. Every task gets a due date.

    due_date: YYYY-MM-DD, ONLY when the user stated a deadline (resolve words like
      "Thursday" or "next week" using today's date from the system prompt).
    due_in_days: used when there is no stated deadline, to set urgency from context:
      1 = urgent or unspecified (next business day), 3 = soon, 7 = can wait.
    """
    return task_service.create_task(
        Task(title=title, description=description, due_date=due_date),
        due_in_days=due_in_days,
    )


@app.tool()
def list_tasks_tool(limit: int = 50, status: str | None = None) -> list[dict]:
    """Use this when the user wants to see or list their tasks.
    status can be "open", "done", or omitted for all tasks."""
    return task_service.list_tasks(limit, status)


@app.tool()
def get_task_tool(task_id: str) -> dict | None:
    """Use this when the user wants the details of one task, given its id"""
    return task_service.get_task(task_id)


@app.tool()
def complete_task_tool(task_id: str) -> str:
    """Use this when the user wants to mark a task as done/finished, given its id"""
    return task_service.complete_task(task_id)
