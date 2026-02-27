from fastapi import APIRouter, Depends, Query, Form, File, UploadFile
from sqlalchemy.orm import Session
from typing import Optional
import os
import uuid
from database.db import get_db
from models.complaint_model import Complaint
from models.user_model import User
from utils.geo_utils import is_near
from utils.response_formatter import list_response, success_response, error_response
from utils.image_utils import UPLOAD_DIR
from services.department_router import route_department
from api.auth import get_current_user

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


@router.get("/my")
def get_my_complaints(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    complaints = db.query(Complaint).filter(Complaint.user_id == current_user.id).order_by(Complaint.created_at.desc()).all()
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

@router.post("/report")
async def report_complaint(
    description: str = Form(...),
    category: str = Form(...),
    latitude: float = Form(...),
    longitude: float = Form(...),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Geo-Boundary Validation (Disabled for easier testing from any location)
    # if not (20.87 <= latitude <= 20.98) or not (77.74 <= longitude <= 77.83):
    #     return error_response("Location outside Amravati Municipal Corporation boundary")
        
    before_image_filename = None
    if image:
        ext = os.path.splitext(image.filename)[1]
        before_image_filename = f"before_{uuid.uuid4().hex}{ext}"
        filepath = os.path.join(UPLOAD_DIR, before_image_filename)
        with open(filepath, "wb") as buffer:
            buffer.write(await image.read())
            
    # AI Department Routing
    assigned_category = category
    if image and before_image_filename:
        assigned_category = route_department(description, filepath)
    else:
        assigned_category = route_department(description, "")
        
    new_complaint = Complaint(
        description=description,
        category=assigned_category or category,
        latitude=latitude,
        longitude=longitude,
        location_source="gps",
        before_image=before_image_filename,
        status="RECEIVED",
        priority="HIGH" if assigned_category in ["Water", "Electrical"] else ("MODERATE" if assigned_category == "Road" else "LOW"),
        user_id=current_user.id
    )
    db.add(new_complaint)
    db.commit()
    db.refresh(new_complaint)
    return success_response("Complaint reported successfully", {"id": new_complaint.id})