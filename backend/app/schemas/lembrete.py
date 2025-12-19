"""
Pydantic schemas for Lembrete (Reminder) entity.
"""
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import date, datetime
from app.schemas.common import BaseResponseSchema


class LembreteBase(BaseModel):
    """Base schema for Lembrete."""
    tipo: str = Field(..., max_length=50)
    descricao: str = Field(..., min_length=1)
    data_vencimento: date
    status: str = Field("pendente", max_length=9)
    urgencia: str = Field("media", max_length=5)  # baixa, media, alta
    cliente_id: Optional[str] = None


class LembreteCreate(LembreteBase):
    """Schema for creating a lembrete."""
    pass


class LembreteUpdate(BaseModel):
    """Schema for updating a lembrete."""
    tipo: Optional[str] = Field(None, max_length=50)
    descricao: Optional[str] = Field(None, min_length=1)
    data_vencimento: Optional[date] = None
    status: Optional[str] = Field(None, max_length=9)
    urgencia: Optional[str] = Field(None, max_length=5)
    cliente_id: Optional[str] = None


class LembreteResponse(LembreteBase, BaseResponseSchema):
    """Schema for lembrete response."""
    model_config = ConfigDict(from_attributes=True)


class LembreteComplete(BaseModel):
    """Schema for marking lembrete as complete."""
    completed_at: datetime = Field(default_factory=datetime.utcnow)
