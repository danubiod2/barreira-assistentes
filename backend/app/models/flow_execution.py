from sqlalchemy import Column, String, DateTime, Enum, JSON, ForeignKey
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.database import Base
import enum


class FlowExecutionStatus(str, enum.Enum):
    RUNNING = "running"  # Em execução
    COMPLETED = "completed"  # Completado
    TRANSFERRED = "transferred"  # Transferido para humano
    ERROR = "error"  # Erro


class FlowExecution(Base):
    __tablename__ = "flow_executions"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    conversation_id = Column(String, ForeignKey('conversations.id'), nullable=False, index=True)
    flow_id = Column(String, nullable=False)  # ID do flow sendo executado
    
    # Estado da execução
    current_node_id = Column(String, nullable=True)  # Nó atual
    state = Column(JSON, default=dict)  # Variáveis do flow (dados coletados, etc)
    status = Column(Enum(FlowExecutionStatus), default=FlowExecutionStatus.RUNNING, nullable=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    completed_at = Column(DateTime, nullable=True)
    
    # Relacionamento
    conversation = relationship("Conversation", foreign_keys=[conversation_id])
    
    def __repr__(self):
        return f"<FlowExecution {self.flow_id} - {self.status}>"
