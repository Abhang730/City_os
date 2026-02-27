from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime

from database.db import get_db
from models.complaint_model import Complaint
from services.priority_engine import calculate_priority
from utils.response_formatter import success_response, error_response

router = APIRouter(tags=["Upvote"])


@router.post("/{complaint_id}")
def upvote(complaint_id: int, db: Session = Depends(get_db)):
    complaint = db.get(Complaint, complaint_id)

    if not complaint:
        return error_response("Complaint not found")

    complaint.upvotes += 1

    complaint.priority = calculate_priority(
        complaint.category,
        complaint.supporters,
        complaint.upvotes,
        complaint.created_at
    )

    complaint.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(complaint)

    return success_response(
        "Upvoted successfully",
        {
            "complaint_id": complaint.id,
            "upvotes": complaint.upvotes,
            "priority": complaint.priority.lower()
        }
    )