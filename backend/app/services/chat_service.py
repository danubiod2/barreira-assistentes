from typing import Optional, List, Dict
from sqlalchemy.orm import Session
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.user import User
from app.services.ai_service import ai_service
from app.services.ai.provider_factory import ProviderFactory, ProviderType
import logging

logger = logging.getLogger(__name__)

class ChatService:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ChatService, cls).__new__(cls)
        return cls._instance

    def create_conversation(self, db: Session, client_phone: str, client_name: str) -> Conversation:
        """Create a new conversation"""
        db_conversation = Conversation(
            client_phone=client_phone, 
            client_name=client_name,
            status="waiting"
        )
        db.add(db_conversation)
        db.commit()
        db.refresh(db_conversation)
        return db_conversation

    def get_conversation(self, db: Session, conversation_id: str) -> Optional[Conversation]:
        """Get a conversation by ID"""
        return db.query(Conversation).filter(Conversation.id == conversation_id).first()

    def get_user_conversations(self, db: Session, user_id: str, skip: int = 0, limit: int = 50) -> List[Conversation]:
        """Get all conversations assigned to a specific user (agent)"""
        return db.query(Conversation).filter(
            Conversation.assigned_to_id == user_id
        ).order_by(Conversation.updated_at.desc()).offset(skip).limit(limit).all()

    def add_message(self, db: Session, conversation_id: int, role: str, content: str) -> Message:
        """Add a message to a conversation"""
        message = Message(
            conversation_id=conversation_id,
            role=role,
            content=content
        )
        db.add(message)
        db.commit()
        db.refresh(message)
        
        # Update conversation timestamp
        conversation = db.query(Conversation).get(conversation_id)
        if conversation:
            conversation.updated_at = message.created_at
            db.commit()
            
        return message

    async def generate_response(
        self, 
        db: Session, 
        conversation_id: int, 
        user_message: str,
        user: User
    ) -> str:
        """Generate AI response for a conversation"""
        # 1. Get Conversation
        conversation = self.get_conversation(db, conversation_id)
        if not conversation:
            raise ValueError("Conversation not found")

        # 2. Get AI Settings using AIService
        ai_config = ai_service.get_provider_config(db)
        
        # 3. Create Provider
        try:
            # Determine provider type from settings
            settings = ai_service.get_settings(db)
            provider_type = ProviderType(settings.active_provider)
            
            provider = ProviderFactory.create_provider(provider_type, ai_config)
            
            # 4. Get Context (History)
            # Limit history to last 10 messages to save tokens/context
            history_messages = db.query(Message).filter(
                Message.conversation_id == conversation_id
            ).order_by(Message.created_at.desc()).limit(10).all()
            
            # Reverse back to chronological order
            history_messages.reverse()
            
            formatted_messages = []
            for msg in history_messages:
                formatted_messages.append({"role": msg.role, "content": msg.content})
            
            # Add current user message
            formatted_messages.append({"role": "user", "content": user_message})
            
            # 5. Call AI
            response_text = await provider.chat_completion(
                messages=formatted_messages,
                temperature=ai_config.get("temperature", 0.7),
                max_tokens=ai_config.get("max_tokens", 1000)
            )
            
            return response_text
            
        except Exception as e:
            logger.error(f"Error generating AI response: {str(e)}")
            raise e

chat_service = ChatService()
