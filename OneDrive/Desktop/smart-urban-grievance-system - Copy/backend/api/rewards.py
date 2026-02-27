from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.db import get_db
from models.complaint_model import Complaint

router = APIRouter(tags=["Rewards"])


@router.get("/")
def get_rewards(db: Session = Depends(get_db)):
    completed = db.query(Complaint).filter(
        Complaint.status.in_(["COMPLETED", "VERIFIED"])
    ).count()

    civic_score = completed * 10

    rank = (
        "Gold Citizen" if civic_score >= 200
        else "Silver Citizen" if civic_score >= 100
        else "Bronze Citizen"
    )

    return {
        "user_id": "anon",
        "name": "Citizen",
        "civic_score": civic_score,
        "rank": rank
    }