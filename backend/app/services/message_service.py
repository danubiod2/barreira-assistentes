"""
Service for Message management with business logic.
"""
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List
from app.services.base_service import BaseService
from app.crud.message_crud import message_crud, MessageCRUD
from app.models.message import Message
from app.schemas.message import MessageCreate, MessageUpdate
from app.services.conversation_service import conversation_service


class MessageService(BaseService[Message, MessageCreate, MessageUpdate, MessageCRUD]):
    """Service for Message entity with business logic."""
    
    def __init__(self):
        super().__init__(message_crud)
    
    def after_create(self, db: Session, obj: Message) -> None:
        """Update conversation after message creation."""
        try:
            # Increment unread count and update last message time
            conversation_service.increment_unread(db, obj.conversation_id)
        except Exception as e:
            self.logger.error(f"Error updating conversation after message: {str(e)}")
    
    def get_conversation_messages(
        self,
        db: Session,
        conversation_id: str,
        skip: int = 0,
        limit: int = 100
    ) -> List[Message]:
        """Get all messages for a conversation."""
        try:
            filters = {"conversation_id": conversation_id}
            messages = self.crud.get_multi(
                db,
                skip=skip,
                limit=limit,
                filters=filters,
                sort_by="created_at",
                sort_desc=False
            )
            return messages
        except Exception as e:
            self.logger.error(f"Error getting conversation messages: {str(e)}")
            raise
    
    def mark_as_delivered(self, db: Session, id: str) -> Message:
        """Mark message as delivered."""
        try:
            message = self.crud.get_or_404(db, id)
            message.status = "entregue"
            message.delivered_at = datetime.utcnow()
            
            db.commit()
            db.refresh(message)
            
            return message
        except Exception as e:
            self.logger.error(f"Error marking message as delivered: {str(e)}")
            db.rollback()
            raise
    
    def mark_as_read(self, db: Session, id: str) -> Message:
        """Mark message as read."""
        try:
            message = self.crud.get_or_404(db, id)
            message.status = "lida"
            message.read_at = datetime.utcnow()
            
            db.commit()
            db.refresh(message)
            
            return message
        except Exception as e:
            self.logger.error(f"Error marking message as read: {str(e)}")
            db.rollback()
            raise


# Create singleton instance
message_service = MessageService()
