from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from datetime import datetime
from database.db import Base


class ComplaintHistory(Base):
    __tablename__ = "complaint_history"

    id = Column(Integer, primary_key=True, index=True)

    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False)

    status = Column(String, nullable=False)
    updated_by = Column(String, default="system")  # officer | system | ai

    timestamp = Column(DateTime, default=datetime.utcnow)