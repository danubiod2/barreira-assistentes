"""
CRUD operations for User entity.
"""
from sqlalchemy.orm import Session
from typing import Optional
from app.crud.base_crud import BaseCRUD
from app.models.user import User
from app.schemas.user_schema import UserCreate, UserUpdate


class UserCRUD(BaseCRUD[User, UserCreate, UserUpdate]):
    """CRUD operations for User."""
    
    def __init__(self):
        super().__init__(User)
    
    def get_by_email(self, db: Session, email: str) -> Optional[User]:
        """Get user by email."""
        return self.get_by_field(db, "email", email)
    
    def authenticate(self, db: Session, email: str, password: str) -> Optional[User]:
        """Authenticate user by email and password."""
        user = self.get_by_email(db, email)
        if not user:
            return None
        if not user.verify_password(password):
            return None
        return user


# Create singleton instance
user_crud = UserCRUD()
