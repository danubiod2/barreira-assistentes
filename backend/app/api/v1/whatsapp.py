from fastapi import APIRouter, Depends, HTTPException, Request, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import os

from app.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.conversation import Conversation, ConversationStatus
from app.models.message import Message, MessageSenderType, MessageStatus
from app.services.whatsapp import MetaWhatsAppProvider, TwilioWhatsAppProvider, WAHAProvider

router = APIRouter()


# Pydantic models
class SendMessageRequest(BaseModel):
    conversation_id: str
    message: str
    media_url: Optional[str] = None


class ConversationResponse(BaseModel):
    id: str
    client_phone: str
    client_name: str
    status: str
    assigned_to_id: Optional[str]
    department: Optional[str]
    unread_count: int
    created_at: datetime
    last_message_at: datetime
    
    class Config:
        from_attributes = True


class MessageResponse(BaseModel):
    id: str
    sender_type: str
    content: str
    created_at: datetime
    
    class Config:
        from_attributes = True


def get_whatsapp_provider(db: Session = None):
    """Get configured WhatsApp provider from database or environment"""
    # Try to get from database first
    if db:
        try:
            from app.models.whatsapp_settings import WhatsAppSettings
            from app.core.encryption import decrypt_value
            
            settings = db.query(WhatsAppSettings).first()
            
            if settings and settings.is_configured:
                provider_type = settings.active_provider
                
                if provider_type == "meta":
                    return MetaWhatsAppProvider(
                        phone_number_id=settings.meta_phone_number_id or "",
                        access_token=decrypt_value(settings.meta_access_token) if settings.meta_access_token else ""
                    )
                elif provider_type == "twilio":
                    return TwilioWhatsAppProvider(
                        account_sid=settings.twilio_account_sid or "",
                        auth_token=decrypt_value(settings.twilio_auth_token) if settings.twilio_auth_token else "",
                        from_number=settings.twilio_from_number or ""
                    )
                elif provider_type == "waha":
                    return WAHAProvider(
                        base_url=settings.waha_base_url or "http://localhost:3000",
                        api_key=decrypt_value(settings.waha_api_key) if settings.waha_api_key else None,
                        session=settings.waha_session or "default"
                    )
        except Exception as e:
            print(f"Error loading WhatsApp settings from database: {e}")
    
    # Fallback to environment variables
    provider_type = os.getenv("WHATSAPP_PROVIDER", "meta")
    
    if provider_type == "meta":
        return MetaWhatsAppProvider(
            phone_number_id=os.getenv("META_PHONE_NUMBER_ID", ""),
            access_token=os.getenv("META_ACCESS_TOKEN", "")
        )
    elif provider_type == "twilio":
        return TwilioWhatsAppProvider(
            account_sid=os.getenv("TWILIO_ACCOUNT_SID", ""),
            auth_token=os.getenv("TWILIO_AUTH_TOKEN", ""),
            from_number=os.getenv("TWILIO_FROM_NUMBER", "")
        )
    elif provider_type == "waha":
        return WAHAProvider(
            base_url=os.getenv("WAHA_BASE_URL", "http://localhost:3000"),
            api_key=os.getenv("WAHA_API_KEY"),
            session=os.getenv("WAHA_SESSION", "default")
        )
    else:
        raise ValueError(f"Unknown WhatsApp provider: {provider_type}")


@router.get("/whatsapp/webhook")
async def verify_webhook(
    request: Request,
    db: Session = Depends(get_db)
):
    """Verify webhook (Meta only)"""
    provider = get_whatsapp_provider(db)
    params = dict(request.query_params)
    
    challenge = provider.verify_webhook(params)
    if challenge:
        return int(challenge)
    
    return {"status": "ok"}


@router.post("/whatsapp/webhook")
async def receive_webhook(
    request: Request,
    db: Session = Depends(get_db)
):
    """Receive WhatsApp messages from webhook"""
    try:
        # Get payload (JSON for Meta/WAHA, form for Twilio)
        content_type = request.headers.get("content-type", "")
        
        if "application/json" in content_type:
            payload = await request.json()
        else:
            # Form data (Twilio)
            form = await request.form()
            payload = dict(form)
        
        # Parse message using provider
        provider = get_whatsapp_provider(db)
        message_data = provider.parse_webhook(payload)
        
        if not message_data:
            return {"status": "ignored"}
        
        # Get or create conversation
        conversation = db.query(Conversation).filter(
            Conversation.client_phone == message_data["from"]
        ).first()
        
        if not conversation:
            conversation = Conversation(
                client_phone=message_data["from"],
                client_name=message_data.get("name", "Cliente"),
                status=ConversationStatus.WAITING,
                unread_count=1
            )
            db.add(conversation)
            db.flush()
        else:
            conversation.unread_count += 1
            conversation.last_message_at = datetime.utcnow()
        
        # Save message
        message = Message(
            conversation_id=conversation.id,
            sender_type=MessageSenderType.CLIENT,
            content=message_data["text"],
            whatsapp_message_id=message_data.get("message_id"),
            status=MessageStatus.DELIVERED
        )
        db.add(message)
        db.commit()
        
        # Check if conversation has active flow
        if conversation.status == ConversationStatus.BOT and conversation.active_flow_id:
            from app.services.flow_engine import FlowEngine
            
            # TODO: Load flow data from database
            # For now, flow execution is manual
            # flow_data = load_flow_from_db(conversation.active_flow_id)
            # flow_engine = FlowEngine(db)
            # await flow_engine.execute_flow(conversation, message_data["text"], flow_data)
            pass
        
        # If no active flow and conversation is waiting, check for trigger
        elif conversation.status == ConversationStatus.WAITING:
            from app.services.flow_engine import find_matching_flow
            
            flow_data = find_matching_flow(db, message_data["text"])
            if flow_data:
                # Start flow
                conversation.active_flow_id = flow_data.get("id")
                conversation.status = ConversationStatus.BOT
                db.commit()
                
                # Execute first node
                from app.services.flow_engine import FlowEngine
                flow_engine = FlowEngine(db)
                await flow_engine.execute_flow(conversation, message_data["text"], flow_data)
        
        return {"status": "ok"}
        
    except Exception as e:
        print(f"Webhook error: {e}")
        return {"status": "error", "message": str(e)}


@router.post("/whatsapp/send")
async def send_message(
    data: SendMessageRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Send WhatsApp message (attendant)"""
    # Get conversation
    conversation = db.query(Conversation).filter(
        Conversation.id == data.conversation_id
    ).first()
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    # Send via WhatsApp
    provider = get_whatsapp_provider(db)
    result = await provider.send_message(
        to=conversation.client_phone,
        message=data.message,
        media_url=data.media_url
    )
    
    # Save message
    message = Message(
        conversation_id=conversation.id,
        sender_type=MessageSenderType.ATTENDANT,
        sender_id=current_user.id,
        content=data.message,
        media_url=data.media_url,
        whatsapp_message_id=result.get("message_id"),
        status=MessageStatus.SENT
    )
    db.add(message)
    
    # Update conversation
    conversation.last_message_at = datetime.utcnow()
    conversation.unread_count = 0  # Reset unread
    
    db.commit()
    
    return {"status": "sent", "message_id": result.get("message_id")}


@router.get("/conversations", response_model=List[ConversationResponse])
async def list_conversations(
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List conversations (queue)"""
    query = db.query(Conversation)
    
    if status:
        query = query.filter(Conversation.status == status)
    
    # Order by priority and last message
    conversations = query.order_by(
        Conversation.priority.desc(),
        Conversation.last_message_at.desc()
    ).all()
    
    return conversations


@router.get("/conversations/{conversation_id}/messages", response_model=List[MessageResponse])
async def get_conversation_messages(
    conversation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get messages from a conversation"""
    messages = db.query(Message).filter(
        Message.conversation_id == conversation_id
    ).order_by(Message.created_at.asc()).all()
    
    return messages


@router.post("/conversations/{conversation_id}/assume")
async def assume_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Attendant assumes a conversation"""
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id
    ).first()
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    conversation.assigned_to_id = current_user.id
    conversation.status = ConversationStatus.ACTIVE
    db.commit()
    
    return {"status": "assumed"}


@router.post("/conversations/{conversation_id}/close")
async def close_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Close a conversation"""
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id
    ).first()
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    conversation.status = ConversationStatus.CLOSED
    conversation.closed_at = datetime.utcnow()
    db.commit()
    
    return {"status": "closed"}


@router.post("/conversations/{conversation_id}/transfer")
async def transfer_conversation(
    conversation_id: str,
    to_user_id: Optional[str] = None,
    to_department: Optional[str] = None,
    reason: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Transfer conversation to another attendant or department"""
    from app.models.conversation_transfer import ConversationTransfer
    
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id
    ).first()
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    # Create transfer record
    transfer = ConversationTransfer(
        conversation_id=conversation_id,
        from_user_id=current_user.id,
        to_user_id=to_user_id,
        to_department=to_department,
        reason=reason
    )
    db.add(transfer)
    
    # Update conversation
    if to_user_id:
        conversation.assigned_to_id = to_user_id
    else:
        conversation.assigned_to_id = None
        conversation.department = to_department
        conversation.status = ConversationStatus.WAITING
    
    db.commit()
    
    return {"status": "transferred"}
