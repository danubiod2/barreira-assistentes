from sqlalchemy import Column, String, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.database import Base


class ConversationTransfer(Base):
    __tablename__ = "conversation_transfers"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    conversation_id = Column(String, ForeignKey('conversations.id'), nullable=False, index=True)
    
    # De quem para quem
    from_user_id = Column(String, ForeignKey('users.id'), nullable=False)
    from_user = relationship("User", foreign_keys=[from_user_id])
    
    to_user_id = Column(String, ForeignKey('users.id'), nullable=True)  # Pode ser null se for para departamento
    to_user = relationship("User", foreign_keys=[to_user_id])
    
    to_department = Column(String, nullable=True)  # Departamento destino
    
    # Motivo
    reason = Column(Text, nullable=True)
    
    # Timestamp
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relacionamento
    conversation = relationship("Conversation", back_populates="transfers")
    
    def __repr__(self):
        return f"<Transfer {self.from_user_id} -> {self.to_user_id or self.to_department}>"
