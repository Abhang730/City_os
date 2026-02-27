import json
import hashlib
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEDGER_PATH = os.path.join(BASE_DIR, "data", "ledger.json")


def calculate_hash(data: dict) -> str:
    encoded = json.dumps(data, sort_keys=True).encode()
    return hashlib.sha256(encoded).hexdigest()


def verify_ledger():
    if not os.path.exists(LEDGER_PATH):
        return True, 0

    with open(LEDGER_PATH, "r") as f:
        ledger = json.load(f)

    for i in range(1, len(ledger)):
        current = ledger[i]
        previous = ledger[i - 1]

        if current["previous_hash"] != previous["hash"]:
            return False, len(ledger)

        temp_block = current.copy()
        block_hash = temp_block.pop("hash")

        if calculate_hash(temp_block) != block_hash:
            return False, len(ledger)

    return True, len(ledger)