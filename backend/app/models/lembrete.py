import uuid
from sqlalchemy import Column, String, DateTime, Enum as SQLEnum, Date, Text, ForeignKey
from datetime import datetime
import enum
from app.database import Base


class LembreteStatus(str, enum.Enum):
    PENDENTE = "Pendente"
    CONCLUIDO = "Concluído"
    ATRASADO = "Atrasado"


class LembreteUrgencia(str, enum.Enum):
    BAIXA = "Baixa"
    MEDIA = "Média"
    ALTA = "Alta"


class Lembrete(Base):
    __tablename__ = "lembretes"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tipo = Column(String, nullable=False)  # DARF, DAS, DCTFWeb, etc.
    descricao = Column(Text)
    data_vencimento = Column(Date, nullable=False)
    status = Column(SQLEnum(LembreteStatus), default=LembreteStatus.PENDENTE, nullable=False)
    urgencia = Column(SQLEnum(LembreteUrgencia), default=LembreteUrgencia.MEDIA, nullable=False)
    cliente_id = Column(String, ForeignKey("clientes.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
