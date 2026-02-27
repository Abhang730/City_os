from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Index
from datetime import datetime
from database.db import Base


class Complaint(Base):
    __tablename__ = "complaints"

    # -------- BASIC INFO --------
    id = Column(Integer, primary_key=True, index=True)
    description = Column(String, nullable=False)
    category = Column(String, nullable=False, index=True)
    user_id = Column(Integer, index=True, nullable=True)

    # -------- LOCATION --------
    latitude = Column(Float, nullable=False, index=True)
    longitude = Column(Float, nullable=False, index=True)

    # -------- LOCATION METADATA --------
    location_source = Column(String, default="manual")  # gps | manual
    location_accuracy = Column(Float, nullable=True)
    municipality = Column(String, default="Amravati Municipal Corporation")

    # -------- STATUS TRACKING --------
    status = Column(String, default="RECEIVED", index=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # -------- PRIORITY ENGINE --------
    priority = Column(String, default="LOW", index=True)
    upvotes = Column(Integer, default=0)
    supporters = Column(Integer, default=1)

    # -------- VALIDATION --------
    is_fake = Column(Boolean, default=False)

    # -------- IMAGE PATHS --------
    before_image = Column(String, nullable=True)
    after_image = Column(String, nullable=True)

    # -------- BLOCKCHAIN --------
    ledger_hash = Column(String, nullable=True, unique=True)


# Composite index for duplicate detection
Index("idx_location_category", Complaint.latitude, Complaint.longitude, Complaint.category)