from database.db import engine, Base
from sqlalchemy import inspect
from sqlalchemy.exc import OperationalError

# Import ALL models here
from models.complaint_model import Complaint
from models.complaint_history_model import ComplaintHistory
from models.user_model import User
from models.reward_model import Reward


def init_database():
    try:
        Base.metadata.create_all(bind=engine)
        print("Database initialized successfully!")
    except OperationalError as e:
        print(f"Database initialization error: {e}")

    # No dynamic ALTER TABLE for timestamp defaults
    # We rely on SQLAlchemy model defaults only