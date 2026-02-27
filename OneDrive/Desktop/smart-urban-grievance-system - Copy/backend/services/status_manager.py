from typing import List

STATUS_FLOW: List[str] = [
    "RECEIVED",
    "VERIFYING",
    "ASSIGNED",
    "IN_PROGRESS",
    "COMPLETED",
    "VERIFIED"
]

TERMINAL_STATUSES = {"VERIFIED"}


def next_status(current_status: str) -> str:
    if current_status not in STATUS_FLOW:
        return current_status

    if current_status in TERMINAL_STATUSES:
        return current_status

    index = STATUS_FLOW.index(current_status)

    if index < len(STATUS_FLOW) - 1:
        return STATUS_FLOW[index + 1]

    return current_status


def is_valid_transition(current: str, new: str) -> bool:
    if current not in STATUS_FLOW or new not in STATUS_FLOW:
        return False

    current_index = STATUS_FLOW.index(current)
    new_index = STATUS_FLOW.index(new)

    return new_index == current_index + 1


def is_terminal(status: str) -> bool:
    return status in TERMINAL_STATUSES