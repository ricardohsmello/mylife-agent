from dataclasses import dataclass, field
from datetime import datetime, timezone


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


@dataclass
class Task:
    title: str
    description: str
    status: str = "open"  # "open" | "done"; legacy documents without status count as open
    created_at: str = field(default_factory=_now)
