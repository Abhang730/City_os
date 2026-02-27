from fastapi import APIRouter, UploadFile, File, Depends
from sqlalchemy.orm import Session
from datetime import datetime

from database.db import get_db
from models.complaint_model import Complaint
from ai_engine.vision.verification import repair_verified
from utils.image_utils import save_after_image, get_before_image_path, get_after_image_path
from utils.response_formatter import success_response, error_response
from blockchain.ledger import add_to_ledger

router = APIRouter(tags=["Verification"])


@router.post("/{complaint_id}")
async def verify_repair(
    complaint_id: int,
    after: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    complaint = db.get(Complaint, complaint_id)

    if not complaint:
        return error_response("Complaint not found")

    if not complaint.before_image:
        return error_response("Original image missing")

    after_filename = save_after_image(complaint_id, after)
    complaint.after_image = after_filename

    before_path = get_before_image_path(complaint.before_image)
    after_path = get_after_image_path(after_filename)

    if not before_path or not after_path:
        return error_response("Image path error")

    verified = repair_verified(before_path, after_path)

    if verified:
        complaint.status = "VERIFIED"
        if not complaint.ledger_hash:
            hash_val = add_to_ledger({
                "id": complaint.id,
                "category": complaint.category,
                "status": "VERIFIED",
                "location": f"{complaint.latitude},{complaint.longitude}"
            })
            complaint.ledger_hash = hash_val
    else:
        complaint.status = "IN_PROGRESS"

    complaint.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(complaint)

    return success_response(
        "Verification complete",
        {
            "verified": verified,
            "status": complaint.status.lower()
        }
    )