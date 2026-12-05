import os
from dataclasses import asdict
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo
from functools import lru_cache

from bson import ObjectId
from pymongo import MongoClient
from pymongo.collection import Collection

from mylife_agent.domain.task import Task


@lru_cache(maxsize=1)
def _tasks_collection() -> Collection:
    client = MongoClient(os.environ["MONGODB_URI"], appname="mylife-agent")
    return client["mylife"]["tasks"]


_TZ = ZoneInfo("America/Sao_Paulo")
_ALLOWED_DAYS = (1, 3, 7)


def today() -> date:
    return datetime.now(_TZ).date()


def _next_weekday(d: date) -> date:
    while d.weekday() >= 5:  # Saturday/Sunday -> Monday
        d += timedelta(days=1)
    return d


def default_due_date(due_in_days: int = 1) -> date:
    """1 = next business day; 3 and 7 = that many days ahead, moved to a weekday."""
    days = due_in_days if due_in_days in _ALLOWED_DAYS else 1
    return _next_weekday(today() + timedelta(days=days))


def create_task(task: Task, due_in_days: int = 1) -> str:
    """A task always gets a due date: the one given, or a default based on due_in_days."""
    if task.due_date:
        try:
            task.due_date = date.fromisoformat(task.due_date).isoformat()
        except ValueError:
            task.due_date = None
    if not task.due_date:
        task.due_date = default_due_date(due_in_days).isoformat()
    result = _tasks_collection().insert_one(asdict(task))
    return f"Task created with id {result.inserted_id}, due {task.due_date}"


def _serialize(doc: dict) -> dict:
    return {**doc, "_id": str(doc["_id"])}


def list_tasks(limit: int = 50, status: str | None = None) -> list[dict]:
    """status: "open" (includes legacy docs without status), "done", or None for all."""
    query: dict = {}
    if status == "open":
        query = {"status": {"$ne": "done"}}
    elif status == "done":
        query = {"status": "done"}
    cursor = _tasks_collection().find(query).sort("_id", -1).limit(limit)
    return [_serialize(doc) for doc in cursor]


def get_task(task_id: str) -> dict | None:
    if not ObjectId.is_valid(task_id):
        return None
    doc = _tasks_collection().find_one({"_id": ObjectId(task_id)})
    return _serialize(doc) if doc else None


def complete_task(task_id: str) -> str:
    if not ObjectId.is_valid(task_id):
        return "Invalid task id"
    result = _tasks_collection().update_one(
        {"_id": ObjectId(task_id)},
        {"$set": {"status": "done", "completed_at": datetime.now(timezone.utc).isoformat()}},
    )
    return "Task completed" if result.matched_count else "Task not found"
