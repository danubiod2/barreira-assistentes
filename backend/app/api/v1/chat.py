from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List, Dict
from app.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.services.chat_service import chat_service
from app.services.ai.provider_factory import ProviderFactory, ProviderType

router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[int] = None

class ChatResponse(BaseModel):
    response: str
    conversation_id: int


@router.post("/message", response_model=ChatResponse)
async def send_message(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Send a message to the AI chatbot"""
    try:
        # Create conversation if not exists
        conversation_id = request.conversation_id
        if not conversation_id:
            conversation = chat_service.create_conversation(
                db, 
                client_phone=current_user.phone or "unknown",
                client_name=current_user.name
            )
            conversation_id = conversation.id
        
        # Add User Message to History
        chat_service.add_message(
            db, 
            conversation_id=conversation_id, 
            role="user", 
            content=request.message
        )
        
        # Generate AI Response
        response_text = await chat_service.generate_response(
            db, 
            conversation_id=conversation_id,
            user_message=request.message,
            user=current_user
        )
        
        # Add AI Response to History
        chat_service.add_message(
            db, 
            conversation_id=conversation_id, 
            role="assistant", 
            content=response_text
        )
        
        return ChatResponse(
            response=response_text,
            conversation_id=conversation_id
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



class ChatTestRequest(BaseModel):
    message: str

@router.post("/test")
async def test_chat(
    request: ChatTestRequest,
    db: Session = Depends(get_db)
):
    """Stateless chat simulation using saved settings"""
    try:
        # Get AI config
        from app.services.ai_service import ai_service
        ai_config = ai_service.get_provider_config(db)
        settings = ai_service.get_settings(db)
        
        # Create Provider
        provider_type = ProviderType(settings.active_provider)
        provider = ProviderFactory.create_provider(provider_type, ai_config)
        
        # Simple message structure
        messages = [
            {"role": "system", "content": "Você é um assistente virtual em modo de teste. Responda de forma concisa."},
            {"role": "user", "content": request.message}
        ]
        
        # Generate
        response_text = await provider.chat_completion(
            messages=messages,
            temperature=ai_config.get("temperature", 0.7),
            max_tokens=ai_config.get("max_tokens", 1000)
        )
        
        return {"success": True, "response": response_text}
        
    except Exception as e:
        print(f"Chat simulation error: {e}")
        return {"success": False, "error": str(e)}


class TestProviderRequest(BaseModel):
    provider_type: str
    config: Dict

@router.post("/test-provider")
async def test_provider(request: TestProviderRequest):
    """Test connection to an AI provider"""
    try:
        # Validate API key is provided
        if request.provider_type in ["openai", "gemini"]:
            if not request.config.get("api_key"):
                return {
                    "success": False,
                    "error": "API key não fornecida"
                }
        
        provider = ProviderFactory.create_provider(
            ProviderType(request.provider_type),
            request.config
        )
        is_connected = provider.test_connection()
        
        if is_connected:
            models = provider.get_models()
            return {
                "success": True,
                "message": f"Conexão com {request.provider_type} estabelecida com sucesso!",
                "models": models
            }
        else:
            error_detail = getattr(provider, 'last_error', 'Verifique se a API key está correta.')
            return {
                "success": False,
                "error": f"Falha ao conectar com {request.provider_type}. {error_detail}"
            }
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"Test provider error: {error_details}")
        return {
            "success": False,
            "error": f"Erro: {str(e)}"
        }

@router.get("/providers")
async def list_providers():
    """List all available AI providers and their information"""
    return ProviderFactory.get_provider_info()

@router.get("/models/{provider_type}")
async def get_provider_models(provider_type: str):
    """Get available models for a specific provider"""
    try:
        config = {"api_key": "dummy"} if provider_type != "ollama" else {"base_url": "http://localhost:11434"}
        provider = ProviderFactory.create_provider(
            ProviderType(provider_type),
            config
        )
        return {"models": provider.get_models()}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
