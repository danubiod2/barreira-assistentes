from sqlalchemy import Column, String, DateTime, Enum, Integer, Text, JSON, ForeignKey, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.database import Base
import enum


class ConversationStatus(str, enum.Enum):
    WAITING = "waiting"  # Aguardando atendente
    BOT = "bot"  # Sendo atendido por bot
    ACTIVE = "active"  # Em atendimento humano
    CLOSED = "closed"  # Finalizado


class Conversation(Base):
    __tablename__ = "conversations"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    client_phone = Column(String, unique=True, nullable=False, index=True)
    client_name = Column(String, nullable=False)
    status = Column(Enum(ConversationStatus), default=ConversationStatus.WAITING, nullable=False)
    
    # Atendimento
    assigned_to_id = Column(String, ForeignKey('users.id'), nullable=True)
    assigned_to = relationship("User", foreign_keys=[assigned_to_id])
    department = Column(String, nullable=True)
    
    # Flow/Bot
    active_flow_id = Column(String, nullable=True)  # ID do flow ativo
    flow_state = Column(JSON, default=dict)  # Estado atual do flow
    
    # Prioridade e controle
    priority = Column(Integer, default=0)  # 0=normal, 1=alta, 2=urgente
    unread_count = Column(Integer, default=0)  # Mensagens não lidas
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    last_message_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    closed_at = Column(DateTime, nullable=True)
    
    # Relacionamentos
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")
    transfers = relationship("ConversationTransfer", back_populates="conversation", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Conversation {self.client_name} ({self.client_phone})>"
