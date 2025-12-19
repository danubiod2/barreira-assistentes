from sqlalchemy import Column, String, DateTime, Enum, Text, ForeignKey, Boolean
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.database import Base
import enum


class MessageSenderType(str, enum.Enum):
    CLIENT = "client"  # Mensagem do cliente
    BOT = "bot"  # Mensagem do bot
    ATTENDANT = "attendant"  # Mensagem do atendente


class MessageStatus(str, enum.Enum):
    SENT = "sent"  # Enviada
    DELIVERED = "delivered"  # Entregue
    READ = "read"  # Lida
    FAILED = "failed"  # Falhou


class Message(Base):
    __tablename__ = "messages"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    conversation_id = Column(String, ForeignKey('conversations.id'), nullable=False, index=True)
    
    # Remetente
    sender_type = Column(Enum(MessageSenderType), nullable=False)
    sender_id = Column(String, ForeignKey('users.id'), nullable=True)  # Se attendant
    sender = relationship("User", foreign_keys=[sender_id])
    
    # Conteúdo
    content = Column(Text, nullable=False)
    media_url = Column(String, nullable=True)  # URL da mídia (imagem, áudio, etc)
    media_type = Column(String, nullable=True)  # image, audio, video, document
    
    # WhatsApp
    whatsapp_message_id = Column(String, unique=True, nullable=True)  # ID da mensagem no WhatsApp
    status = Column(Enum(MessageStatus), default=MessageStatus.SENT, nullable=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
    delivered_at = Column(DateTime, nullable=True)
    read_at = Column(DateTime, nullable=True)
    
    # Relacionamento
    conversation = relationship("Conversation", back_populates="messages")
    
    def __repr__(self):
        return f"<Message {self.sender_type} - {self.content[:30]}>"
