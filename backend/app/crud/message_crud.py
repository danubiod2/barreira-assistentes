"""
CRUD operations for Message entity.
"""
from app.crud.base_crud import BaseCRUD
from app.models.message import Message
from app.schemas.message import MessageCreate, MessageUpdate


class MessageCRUD(BaseCRUD[Message, MessageCreate, MessageUpdate]):
    """CRUD operations for Message."""
    
    def __init__(self):
        super().__init__(Message)


# Create singleton instance
message_crud = MessageCRUD()
