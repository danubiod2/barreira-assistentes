from sqlalchemy import Column, String, Text, Boolean, DateTime, Integer, JSON, ForeignKey
from sqlalchemy.sql import func
from app.database import Base
import uuid


class KnowledgeArticle(Base):
    """Knowledge base article model"""
    __tablename__ = "knowledge_articles"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    
    # Categorization
    category = Column(String, nullable=True)
    tags = Column(JSON, nullable=False, default=list)
    
    # Publishing
    is_published = Column(Boolean, default=False)
    
    # Analytics
    views = Column(Integer, default=0)
    
    # Creator
    created_by = Column(String, ForeignKey("users.id"), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<KnowledgeArticle(title={self.title})>"
