"""
Pydantic schemas for Client/Cliente entity.
"""
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional
from datetime import datetime
from app.schemas.common import BaseResponseSchema


class ClientBase(BaseModel):
    """Base schema for Client."""
    nome: str = Field(..., min_length=1, max_length=255)
    email: Optional[EmailStr] = None
    telefone: Optional[str] = Field(None, max_length=20)
    cpf_cnpj: Optional[str] = Field(None, max_length=18)
    tipo: Optional[str] = Field("PF", max_length=2)  # PF or PJ
    endereco: Optional[dict] = None
    status: str = Field("ativo", max_length=8)


class ClientCreate(ClientBase):
    """Schema for creating a client."""
    pass


class ClientUpdate(BaseModel):
    """Schema for updating a client."""
    nome: Optional[str] = Field(None, min_length=1, max_length=255)
    email: Optional[EmailStr] = None
    telefone: Optional[str] = Field(None, max_length=20)
    cpf_cnpj: Optional[str] = Field(None, max_length=18)
    tipo: Optional[str] = Field(None, max_length=2)
    endereco: Optional[dict] = None
    status: Optional[str] = Field(None, max_length=8)


class ClientResponse(ClientBase, BaseResponseSchema):
    """Schema for client response."""
    model_config = ConfigDict(from_attributes=True)


class ClientNote(BaseModel):
    """Schema for adding a note to a client."""
    content: str = Field(..., min_length=1)
    created_by: str
