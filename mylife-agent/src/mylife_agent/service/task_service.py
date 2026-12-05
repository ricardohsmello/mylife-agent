import os
from dataclasses import asdict
from functools import lru_cache

from bson import ObjectId
from pymongo import MongoClient
from pymongo.collection import Collection

from mylife_agent.domain.task import Task


@lru_cache(maxsize=1)
def _tasks_collection() -> Collection:
    client = MongoClient(os.environ["MONGODB_URI"], appname="mylife-agent")
    return client["mylife"]["tasks"]


def create_task(task: Task) -> str:
    result = _tasks_collection().insert_one(asdict(task))
    return f"Task created with id {result.inserted_id}"


def _serialize(doc: dict) -> dict:
    return {**doc, "_id": str(doc["_id"])}


def list_tasks(limit: int = 50) -> list[dict]:
    cursor = _tasks_collection().find().sort("_id", -1).limit(limit)
    return [_serialize(doc) for doc in cursor]


def get_task(task_id: str) -> dict | None:
    if not ObjectId.is_valid(task_id):
        return None
    doc = _tasks_collection().find_one({"_id": ObjectId(task_id)})
    return _serialize(doc) if doc else None
