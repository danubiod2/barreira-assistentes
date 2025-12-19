import uuid
from sqlalchemy import Column, String, DateTime, Enum as SQLEnum, Text, JSON, Integer, ForeignKey
from datetime import datetime
import enum
from app.database import Base


class FluxoStatus(str, enum.Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    INACTIVE = "inactive"
    ARCHIVED = "archived"


class Fluxo(Base):
    __tablename__ = "fluxos"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    description = Column(Text)
    status = Column(SQLEnum(FluxoStatus), default=FluxoStatus.DRAFT, nullable=False)
    ezflow_data = Column(JSON)  # Stores nodes and edges
    node_count = Column(Integer, default=0)
    created_by = Column(String, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
