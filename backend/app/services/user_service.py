"""
Service for User management with business logic.
"""
from sqlalchemy.orm import Session
from datetime import datetime
from app.services.base_service import BaseService
from app.crud.user_crud import user_crud, UserCRUD
from app.models.user import User
from app.schemas.user_schema import UserCreate, UserUpdate
from app.core.exceptions import AlreadyExistsException, ValidationException, UnauthorizedException


class UserService(BaseService[User, UserCreate, UserUpdate, UserCRUD]):
    """Service for User entity with business logic."""
    
    def __init__(self):
        super().__init__(user_crud)
    
    def validate_create(self, db: Session, obj_in: UserCreate) -> None:
        """Validate user before creation."""
        # Check if email already exists
        existing = self.crud.get_by_email(db, obj_in.email)
        if existing:
            raise AlreadyExistsException("User", "email", obj_in.email)
    
    def validate_update(self, db: Session, db_obj: User, obj_in: UserUpdate) -> None:
        """Validate user before update."""
        # Check if email is being changed and already exists
        if obj_in.email and obj_in.email != db_obj.email:
            existing = self.crud.get_by_email(db, obj_in.email)
            if existing and existing.id != db_obj.id:
                raise AlreadyExistsException("User", "email", obj_in.email)
    
    def authenticate(self, db: Session, email: str, password: str) -> User:
        """Authenticate user and update last login."""
        try:
            user = self.crud.authenticate(db, email, password)
            if not user:
                raise UnauthorizedException("Invalid email or password")
            
            if not user.is_active:
                raise UnauthorizedException("User account is inactive")
            
            # Update last login
            user.last_login = datetime.utcnow()
            db.commit()
            db.refresh(user)
            
            return user
        except UnauthorizedException:
            raise
        except Exception as e:
            self.logger.error(f"Error authenticating user: {str(e)}")
            raise
    
    def change_password(self, db: Session, user_id: str, current_password: str, new_password: str) -> User:
        """Change user password."""
        try:
            user = self.crud.get_or_404(db, user_id)
            
            # Verify current password
            if not user.verify_password(current_password):
                raise ValidationException("Current password is incorrect")
            
            # Set new password
            user.set_password(new_password)
            db.commit()
            db.refresh(user)
            
            return user
        except ValidationException:
            raise
        except Exception as e:
            self.logger.error(f"Error changing password: {str(e)}")
            db.rollback()
            raise
    
    def reset_password(self, db: Session, user_id: str, new_password: str) -> User:
        """Reset user password (admin action)."""
        try:
            user = self.crud.get_or_404(db, user_id)
            user.set_password(new_password)
            db.commit()
            db.refresh(user)
            return user
        except Exception as e:
            self.logger.error(f"Error resetting password: {str(e)}")
            db.rollback()
            raise


# Create singleton instance
user_service = UserService()
