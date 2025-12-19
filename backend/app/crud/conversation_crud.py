"""
CRUD operations for Conversation entity.
"""
from app.crud.base_crud import BaseCRUD
from app.models.conversation import Conversation
from app.schemas.conversation import ConversationCreate, ConversationUpdate


class ConversationCRUD(BaseCRUD[Conversation, ConversationCreate, ConversationUpdate]):
    """CRUD operations for Conversation."""
    
    def __init__(self):
        super().__init__(Conversation)


# Create singleton instance
conversation_crud = ConversationCRUD()
