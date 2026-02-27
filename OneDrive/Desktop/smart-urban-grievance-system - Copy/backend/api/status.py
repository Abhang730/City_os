from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime

from database.db import get_db
from models.complaint_model import Complaint
from models.complaint_history_model import ComplaintHistory
from services.status_manager import next_status
from utils.response_formatter import success_response, error_response
from blockchain.ledger import add_to_ledger

router = APIRouter(tags=["Status"])

VALID_STATUSES = [
    "RECEIVED",
    "VERIFYING",
    "ASSIGNED",
    "IN_PROGRESS",
    "COMPLETED",
    "VERIFIED"
]


@router.post("/{complaint_id}")
def update_status(complaint_id: int, db: Session = Depends(get_db)):
    complaint = db.get(Complaint, complaint_id)

    if not complaint:
        return error_response("Complaint not found")

    old_status = complaint.status
    new_status = next_status(old_status)

    if new_status == old_status:
        return error_response("Already in final stage")

    complaint.status = new_status
    complaint.updated_at = datetime.utcnow()

    history = ComplaintHistory(
        complaint_id=complaint.id,
        status=new_status,
        updated_by="officer"
    )

    db.add(history)
    db.commit()
    db.refresh(complaint)

    # Blockchain integration
    if new_status in ["COMPLETED", "VERIFIED"] and not complaint.ledger_hash:
        hash_val = add_to_ledger({
            "id": complaint.id,
            "category": complaint.category,
            "status": new_status,
            "location": f"{complaint.latitude},{complaint.longitude}"
        })
        complaint.ledger_hash = hash_val
        db.commit()

    return success_response(
        "Status updated",
        {
            "old_status": old_status,
            "new_status": new_status.lower()
        }
    )


@router.post("/set/{complaint_id}/{new_status}")
def set_status(complaint_id: int, new_status: str, db: Session = Depends(get_db)):
    complaint = db.get(Complaint, complaint_id)

    if not complaint:
        return error_response("Complaint not found")

    new_status = new_status.upper()

    if new_status not in VALID_STATUSES:
        return error_response("Invalid status")

    # Officer override: no transition restriction — any status can be force-set
    old_status = complaint.status
    complaint.status = new_status
    complaint.updated_at = datetime.utcnow()

    history = ComplaintHistory(
        complaint_id=complaint.id,
        status=new_status,
        updated_by="officer"
    )

    db.add(history)
    db.commit()
    db.refresh(complaint)

    # Blockchain integration
    if new_status in ["COMPLETED", "VERIFIED"] and not complaint.ledger_hash:
        hash_val = add_to_ledger({
            "id": complaint.id,
            "category": complaint.category,
            "status": new_status,
            "location": f"{complaint.latitude},{complaint.longitude}"
        })
        complaint.ledger_hash = hash_val
        db.commit()

    return success_response("Status set successfully", {"old_status": old_status, "new_status": new_status})