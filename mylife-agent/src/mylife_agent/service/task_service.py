import os
from dataclasses import asdict
from functools import lru_cache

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
