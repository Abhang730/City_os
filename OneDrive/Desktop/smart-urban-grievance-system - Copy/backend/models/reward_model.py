from sqlalchemy import Column, Integer, String
from database.db import Base


class Reward(Base):
    __tablename__ = "rewards"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, nullable=False)
    civic_score = Column(Integer, default=0)
    rank = Column(String, default="Bronze Citizen")