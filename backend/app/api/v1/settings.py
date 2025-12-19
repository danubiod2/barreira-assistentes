from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from app.database import get_db
from app.api.deps import get_current_user
from app.models.user import User

# Import new Services
from app.services.ai_service import ai_service
from app.services.whatsapp_service import whatsapp_service

router = APIRouter()

# ==================== WHATSAPP SETTINGS ====================

class WhatsAppSettingsRequest(BaseModel):
    active_provider: str
    meta_phone_number_id: Optional[str] = None
    meta_access_token: Optional[str] = None
    meta_webhook_verify_token: Optional[str] = None
    twilio_account_sid: Optional[str] = None
    twilio_auth_token: Optional[str] = None
    twilio_from_number: Optional[str] = None
    waha_base_url: Optional[str] = None
    waha_api_key: Optional[str] = None
    waha_session: Optional[str] = "default"

class WhatsAppSettingsResponse(BaseModel):
    id: str
    active_provider: str
    meta_phone_number_id: Optional[str] = None
    meta_access_token_set: bool = False
    meta_webhook_verify_token_set: bool = False
    twilio_account_sid: Optional[str] = None
    twilio_auth_token_set: bool = False
    twilio_from_number: Optional[str] = None
    waha_base_url: Optional[str] = None
    waha_api_key_set: bool = False
    waha_session: Optional[str] = None
    is_configured: bool
    last_tested_at: Optional[datetime] = None
    test_status: Optional[str] = None
    
    class Config:
        from_attributes = True

@router.get("/whatsapp-settings", response_model=WhatsAppSettingsResponse)
async def get_whatsapp_settings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    settings = whatsapp_service.get_settings(db)
    
    return WhatsAppSettingsResponse(
        id=settings.id,
        active_provider=settings.active_provider,
        meta_phone_number_id=settings.meta_phone_number_id,
        meta_access_token_set=bool(settings.meta_access_token),
        meta_webhook_verify_token_set=bool(settings.meta_webhook_verify_token),
        twilio_account_sid=settings.twilio_account_sid,
        twilio_auth_token_set=bool(settings.twilio_auth_token),
        twilio_from_number=settings.twilio_from_number,
        waha_base_url=settings.waha_base_url,
        waha_api_key_set=bool(settings.waha_api_key),
        waha_session=settings.waha_session,
        is_configured=settings.is_configured,
        last_tested_at=settings.last_tested_at,
        test_status=settings.test_status
    )

@router.put("/whatsapp-settings")
async def update_whatsapp_settings(
    data: WhatsAppSettingsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    whatsapp_service.update_settings(db, data.dict(exclude_unset=True))
    return {"status": "success", "message": "Configurações salvas com sucesso"}

# ==================== AI SETTINGS ====================

class AISettingsRequest(BaseModel):
    active_provider: str
    openai_api_key: Optional[str] = None
    openai_model: Optional[str] = "gpt-3.5-turbo"
    gemini_api_key: Optional[str] = None
    gemini_model: Optional[str] = "models/gemini-2.5-flash"
    ollama_url: Optional[str] = "http://localhost:11434"
    ollama_model: Optional[str] = "llama2"
    temperature: float = 0.7
    max_tokens: int = 4000
    sentiment_analysis: bool = True
    auto_learning: bool = True

class AISettingsResponse(BaseModel):
    id: str
    active_provider: str
    openai_api_key_set: bool = False
    openai_model: Optional[str] = None
    gemini_api_key_set: bool = False
    gemini_model: Optional[str] = None
    ollama_url: Optional[str] = None
    ollama_model: Optional[str] = None
    temperature: float
    max_tokens: int
    sentiment_analysis: bool
    auto_learning: bool
    is_configured: bool
    last_tested_at: Optional[datetime] = None
    test_status: Optional[str] = None
    
    class Config:
        from_attributes = True

@router.get("/ai-settings", response_model=AISettingsResponse)
async def get_ai_settings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    settings = ai_service.get_settings(db)
    
    return AISettingsResponse(
        id=settings.id,
        active_provider=settings.active_provider,
        openai_api_key_set=bool(settings.openai_api_key),
        openai_model=settings.openai_model,
        gemini_api_key_set=bool(settings.gemini_api_key),
        gemini_model=settings.gemini_model,
        ollama_url=settings.ollama_url,
        ollama_model=settings.ollama_model,
        temperature=settings.temperature,
        max_tokens=settings.max_tokens,
        sentiment_analysis=settings.sentiment_analysis,
        auto_learning=settings.auto_learning,
        is_configured=settings.is_configured,
        last_tested_at=settings.last_tested_at,
        test_status=settings.test_status
    )

@router.put("/ai-settings")
async def update_ai_settings(
    data: AISettingsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    ai_service.update_settings(db, data.dict(exclude_unset=True))
    return {"status": "success", "message": "Configurações de IA salvas com sucesso"}

