from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime
from sqlalchemy.sql import func
from app.database import Base
import uuid


class AISettings(Base):
    """AI provider settings with encrypted API keys"""
    __tablename__ = "ai_settings"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    
    # Active provider: openai, gemini, ollama
    active_provider = Column(String, nullable=False, default="openai")
    
    # OpenAI settings
    openai_api_key = Column(String, nullable=True)  # Encrypted
    openai_model = Column(String, nullable=True, default="gpt-3.5-turbo")
    
    # Gemini settings
    gemini_api_key = Column(String, nullable=True)  # Encrypted
    gemini_model = Column(String, nullable=True, default="gemini-pro")
    
    # Ollama settings
    ollama_url = Column(String, nullable=True, default="http://localhost:11434")
    ollama_model = Column(String, nullable=True, default="llama2")
    
    # General settings
    temperature = Column(Float, nullable=False, default=0.7)
    max_tokens = Column(Integer, nullable=False, default=4000)
    sentiment_analysis = Column(Boolean, nullable=False, default=True)
    auto_learning = Column(Boolean, nullable=False, default=True)
    
    # Status
    is_configured = Column(Boolean, default=False)
    last_tested_at = Column(DateTime(timezone=True), nullable=True)
    test_status = Column(String, nullable=True)  # success, failed, pending
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<AISettings(provider={self.active_provider}, configured={self.is_configured})>"
