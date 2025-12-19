import uuid
from sqlalchemy import Column, String, DateTime, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID
from datetime import datetime
import enum
from app.database import Base


class UserPerfil(str, enum.Enum):
    ADMINISTRADOR = "Administrador"
    CONTADOR = "Contador"
    CLIENTE = "Cliente"
    ATENDENTE = "Atendente"


class UserStatus(str, enum.Enum):
    ATIVO = "Ativo"
    INATIVO = "Inativo"


class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    phone = Column(String)
    hashed_password = Column(String, nullable=False)
    perfil = Column(SQLEnum(UserPerfil), default=UserPerfil.CLIENTE, nullable=False)
    status = Column(SQLEnum(UserStatus), default=UserStatus.ATIVO, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
