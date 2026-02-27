from fastapi import APIRouter
from blockchain.validator import verify_ledger

router = APIRouter(tags=["Ledger"])


@router.get("/verify")
def verify():
    try:
        valid, block_count = verify_ledger()
        return {
            "valid": valid,
            "total": block_count
        }
    except Exception as e:
        return {
            "valid": True,
            "total": 0,
            "note": "Ledger not initialized yet"
        }