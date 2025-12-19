import uuid
from sqlalchemy import Column, String, DateTime, Enum as SQLEnum, JSON
from datetime import datetime
import enum
from app.database import Base


class ClienteTipo(str, enum.Enum):
    PF = "PF"
    PJ = "PJ"


class ClienteStatus(str, enum.Enum):
    ATIVO = "Ativo"
    INATIVO = "Inativo"
    PENDENTE = "Pendente"


class Cliente(Base):
    __tablename__ = "clientes"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    nome = Column(String, nullable=False)
    email = Column(String, nullable=False)
    telefone = Column(String)
    cpf_cnpj = Column(String, unique=True, nullable=False, index=True)
    tipo = Column(SQLEnum(ClienteTipo), default=ClienteTipo.PF, nullable=False)
    endereco = Column(JSON)  # Stores address as JSON
    status = Column(SQLEnum(ClienteStatus), default=ClienteStatus.ATIVO, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
