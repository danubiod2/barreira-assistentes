"""
Service for Conversation management with business logic.
"""
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional
from app.services.base_service import BaseService
from app.crud.conversation_crud import conversation_crud, ConversationCRUD
from app.models.conversation import Conversation
from app.schemas.conversation import ConversationCreate, ConversationUpdate
from app.core.exceptions import ValidationException


class ConversationService(BaseService[Conversation, ConversationCreate, ConversationUpdate, ConversationCRUD]):
    """Service for Conversation entity with business logic."""
    
    def __init__(self):
        super().__init__(conversation_crud)
    
    def assign_to_user(self, db: Session, conversation_id: str, user_id: str, reason: Optional[str] = None) -> Conversation:
        """Assign conversation to a user."""
        try:
            conversation = self.crud.get_or_404(db, conversation_id)
            conversation.assigned_to_id = user_id
            conversation.status = "ativa"
            
            db.commit()
            db.refresh(conversation)
            
            # TODO: Create conversation_transfer record
            self.logger.info(f"Conversation {conversation_id} assigned to user {user_id}")
            
            return conversation
        except Exception as e:
            self.logger.error(f"Error assigning conversation: {str(e)}")
            db.rollback()
            raise
    
    def transfer_conversation(
        self,
        db: Session,
        conversation_id: str,
        to_user_id: Optional[str] = None,
        to_department: Optional[str] = None,
        reason: Optional[str] = None
    ) -> Conversation:
        """Transfer conversation to another user or department."""
        try:
            conversation = self.crud.get_or_404(db, conversation_id)
            
            if to_user_id:
                conversation.assigned_to_id = to_user_id
            if to_department:
                conversation.department = to_department
            
            db.commit()
            db.refresh(conversation)
            
            # TODO: Create conversation_transfer record
            self.logger.info(f"Conversation {conversation_id} transferred")
            
            return conversation
        except Exception as e:
            self.logger.error(f"Error transferring conversation: {str(e)}")
            db.rollback()
            raise
    
    def close_conversation(self, db: Session, conversation_id: str, reason: Optional[str] = None, notes: Optional[str] = None) -> Conversation:
        """Close a conversation."""
        try:
            conversation = self.crud.get_or_404(db, conversation_id)
            conversation.status = "fechada"
            conversation.closed_at = datetime.utcnow()
            
            db.commit()
            db.refresh(conversation)
            
            self.logger.info(f"Conversation {conversation_id} closed")
            
            return conversation
        except Exception as e:
            self.logger.error(f"Error closing conversation: {str(e)}")
            db.rollback()
            raise
    
    def increment_unread(self, db: Session, conversation_id: str) -> Conversation:
        """Increment unread message count."""
        try:
            conversation = self.crud.get_or_404(db, conversation_id)
            conversation.unread_count += 1
            conversation.last_message_at = datetime.utcnow()
            
            db.commit()
            db.refresh(conversation)
            
            return conversation
        except Exception as e:
            self.logger.error(f"Error incrementing unread count: {str(e)}")
            db.rollback()
            raise
    
    def mark_as_read(self, db: Session, conversation_id: str) -> Conversation:
        """Mark conversation as read."""
        try:
            conversation = self.crud.get_or_404(db, conversation_id)
            conversation.unread_count = 0
            
            db.commit()
            db.refresh(conversation)
            
            return conversation
        except Exception as e:
            self.logger.error(f"Error marking conversation as read: {str(e)}")
            db.rollback()
            raise


# Create singleton instance
conversation_service = ConversationService()
