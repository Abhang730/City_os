from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from database.db import get_db
from models.complaint_model import Complaint
from utils.geo_utils import is_near
from utils.response_formatter import list_response, success_response, error_response

router = APIRouter(tags=["Complaints"])


@router.get("/")
def get_all_complaints(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    status: Optional[str] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Complaint)

    if status:
        query = query.filter(Complaint.status == status.upper())

    if category:
        query = query.filter(Complaint.category == category)

    complaints = query.order_by(Complaint.created_at.desc()).offset(skip).limit(limit).all()

    data = [
        {
            "id": c.id,
            "description": c.description,
            "category": c.category,
            "status": c.status.lower(),
            "priority": c.priority.lower(),
            "latitude": c.latitude,
            "longitude": c.longitude,
            "upvotes": c.upvotes,
            "supporters": c.supporters,
            "is_fake": c.is_fake,
            "created_at": c.created_at.isoformat() if c.created_at else None,
            "updated_at": c.updated_at.isoformat() if c.updated_at else None,
        }
        for c in complaints
    ]

    return list_response(data)


@router.get("/{complaint_id}")
def get_complaint(complaint_id: int, db: Session = Depends(get_db)):
    complaint = db.get(Complaint, complaint_id)

    if not complaint:
        return error_response("Complaint not found")

    return success_response(
        "Complaint retrieved",
        {
            "id": complaint.id,
            "description": complaint.description,
            "category": complaint.category,
            "status": complaint.status.lower(),
            "priority": complaint.priority.lower(),
            "latitude": complaint.latitude,
            "longitude": complaint.longitude,
            "upvotes": complaint.upvotes,
            "supporters": complaint.supporters,
            "before_image": complaint.before_image,
            "after_image": complaint.after_image,
            "created_at": complaint.created_at.isoformat() if complaint.created_at else None,
            "updated_at": complaint.updated_at.isoformat() if complaint.updated_at else None
        }
    )