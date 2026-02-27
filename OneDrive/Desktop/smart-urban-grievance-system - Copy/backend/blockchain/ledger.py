import json
import hashlib
import os
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEDGER_PATH = os.path.join(BASE_DIR, "data", "ledger.json")

os.makedirs(os.path.dirname(LEDGER_PATH), exist_ok=True)


def calculate_hash(data: dict) -> str:
    encoded = json.dumps(data, sort_keys=True).encode()
    return hashlib.sha256(encoded).hexdigest()


def load_ledger():
    if not os.path.exists(LEDGER_PATH):
        return []

    with open(LEDGER_PATH, "r") as f:
        return json.load(f)


def save_ledger(ledger):
    with open(LEDGER_PATH, "w") as f:
        json.dump(ledger, f, indent=4)


def add_to_ledger(data: dict) -> str:
    ledger = load_ledger()

    previous_hash = ledger[-1]["hash"] if ledger else "0"

    block = {
        "timestamp": datetime.utcnow().isoformat(),
        "data": data,
        "previous_hash": previous_hash,
    }

    block["hash"] = calculate_hash(block)

    ledger.append(block)
    save_ledger(ledger)

    return block["hash"]