from sqlalchemy import Column, String, Text, Boolean, DateTime, JSON, ForeignKey
from sqlalchemy.sql import func
from app.database import Base
import uuid


class Flow(Base):
    """Automation flow model"""
    __tablename__ = "flows"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    
    # Trigger configuration
    trigger_type = Column(String, nullable=False)  # keyword, time, manual, webhook
    trigger_value = Column(String, nullable=True)  # keyword text, cron expression, etc
    
    # Flow steps (JSON array)
    steps = Column(JSON, nullable=False, default=list)
    
    # Status
    is_active = Column(Boolean, default=True)
    
    # Creator
    created_by = Column(String, ForeignKey("users.id"), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Flow(name={self.name}, trigger={self.trigger_type})>"
