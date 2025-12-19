from sqlalchemy import Column, String, Text, Boolean, DateTime, JSON
from sqlalchemy.sql import func
from app.database import Base
import uuid


class Department(Base):
    """Department model for routing"""
    __tablename__ = "departments"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False, unique=True)
    description = Column(Text, nullable=True)
    
    # Keywords for automatic routing
    keywords = Column(JSON, nullable=False, default=list)
    
    # Responsible users (array of user IDs)
    responsible_users = Column(JSON, nullable=False, default=list)
    
    # Status
    is_active = Column(Boolean, default=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Department(name={self.name})>"
