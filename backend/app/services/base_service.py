"""
Base service class with common business logic patterns.
"""
from typing import Generic, TypeVar, Type, Optional, List, Dict, Any
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.crud.base_crud import BaseCRUD
from app.models.base_model import BaseModel as DBBaseModel
from app.core.exceptions import NotFoundException, ValidationException
import logging


ModelType = TypeVar("ModelType", bound=DBBaseModel)
CreateSchemaType = TypeVar("CreateSchemaType", bound=BaseModel)
UpdateSchemaType = TypeVar("UpdateSchemaType", bound=BaseModel)
CRUDType = TypeVar("CRUDType", bound=BaseCRUD)


class BaseService(Generic[ModelType, CreateSchemaType, UpdateSchemaType, CRUDType]):
    """
    Base service class with common business logic.
    
    Provides:
    - Transaction management
    - Error handling
    - Logging
    - Common business operations
    """
    
    def __init__(self, crud: CRUDType):
        """
        Initialize service with CRUD instance.
        
        Args:
            crud: CRUD instance for database operations
        """
        self.crud = crud
        self.logger = logging.getLogger(self.__class__.__name__)
    
    def get_by_id(self, db: Session, id: str) -> Optional[ModelType]:
        """
        Get entity by ID.
        
        Args:
            db: Database session
            id: Entity ID
            
        Returns:
            Entity instance or None
        """
        try:
            return self.crud.get(db, id)
        except Exception as e:
            self.logger.error(f"Error getting entity by ID {id}: {str(e)}")
            raise
    
    def get_by_id_or_404(self, db: Session, id: str) -> ModelType:
        """
        Get entity by ID or raise 404.
        
        Args:
            db: Database session
            id: Entity ID
            
        Returns:
            Entity instance
            
        Raises:
            NotFoundException: If entity not found
        """
        try:
            return self.crud.get_or_404(db, id)
        except NotFoundException:
            raise
        except Exception as e:
            self.logger.error(f"Error getting entity by ID {id}: {str(e)}")
            raise
    
    def get_all(
        self,
        db: Session,
        *,
        skip: int = 0,
        limit: int = 100,
        filters: Optional[Dict[str, Any]] = None,
        sort_by: Optional[str] = None,
        sort_desc: bool = False
    ) -> List[ModelType]:
        """
        Get all entities with pagination and filtering.
        
        Args:
            db: Database session
            skip: Number of records to skip
            limit: Maximum number of records
            filters: Filter criteria
            sort_by: Field to sort by
            sort_desc: Sort descending if True
            
        Returns:
            List of entities
        """
        try:
            return self.crud.get_multi(
                db,
                skip=skip,
                limit=limit,
                filters=filters,
                sort_by=sort_by,
                sort_desc=sort_desc
            )
        except Exception as e:
            self.logger.error(f"Error getting entities: {str(e)}")
            raise
    
    def create(self, db: Session, *, obj_in: CreateSchemaType) -> ModelType:
        """
        Create new entity.
        
        Args:
            db: Database session
            obj_in: Creation schema
            
        Returns:
            Created entity
        """
        try:
            self.validate_create(db, obj_in)
            entity = self.crud.create(db, obj_in=obj_in)
            self.after_create(db, entity)
            return entity
        except ValidationException:
            raise
        except Exception as e:
            self.logger.error(f"Error creating entity: {str(e)}")
            db.rollback()
            raise
    
    def update(
        self,
        db: Session,
        *,
        id: str,
        obj_in: UpdateSchemaType | Dict[str, Any]
    ) -> ModelType:
        """
        Update existing entity.
        
        Args:
            db: Database session
            id: Entity ID
            obj_in: Update schema or dict
            
        Returns:
            Updated entity
        """
        try:
            db_obj = self.crud.get_or_404(db, id)
            self.validate_update(db, db_obj, obj_in)
            updated_obj = self.crud.update(db, db_obj=db_obj, obj_in=obj_in)
            self.after_update(db, updated_obj)
            return updated_obj
        except (NotFoundException, ValidationException):
            raise
        except Exception as e:
            self.logger.error(f"Error updating entity {id}: {str(e)}")
            db.rollback()
            raise
    
    def delete(self, db: Session, *, id: str) -> ModelType:
        """
        Delete entity.
        
        Args:
            db: Database session
            id: Entity ID
            
        Returns:
            Deleted entity
        """
        try:
            db_obj = self.crud.get_or_404(db, id)
            self.validate_delete(db, db_obj)
            deleted_obj = self.crud.delete(db, id=id)
            self.after_delete(db, deleted_obj)
            return deleted_obj
        except (NotFoundException, ValidationException):
            raise
        except Exception as e:
            self.logger.error(f"Error deleting entity {id}: {str(e)}")
            db.rollback()
            raise
    
    def count(self, db: Session, filters: Optional[Dict[str, Any]] = None) -> int:
        """
        Count entities.
        
        Args:
            db: Database session
            filters: Filter criteria
            
        Returns:
            Number of entities
        """
        try:
            return self.crud.count(db, filters=filters)
        except Exception as e:
            self.logger.error(f"Error counting entities: {str(e)}")
            raise
    
    # Validation hooks (to be overridden in subclasses)
    
    def validate_create(self, db: Session, obj_in: CreateSchemaType) -> None:
        """
        Validate entity before creation.
        Override in subclasses for custom validation.
        
        Args:
            db: Database session
            obj_in: Creation schema
            
        Raises:
            ValidationException: If validation fails
        """
        pass
    
    def validate_update(
        self,
        db: Session,
        db_obj: ModelType,
        obj_in: UpdateSchemaType | Dict[str, Any]
    ) -> None:
        """
        Validate entity before update.
        Override in subclasses for custom validation.
        
        Args:
            db: Database session
            db_obj: Existing entity
            obj_in: Update schema or dict
            
        Raises:
            ValidationException: If validation fails
        """
        pass
    
    def validate_delete(self, db: Session, db_obj: ModelType) -> None:
        """
        Validate entity before deletion.
        Override in subclasses for custom validation.
        
        Args:
            db: Database session
            db_obj: Entity to delete
            
        Raises:
            ValidationException: If validation fails
        """
        pass
    
    # Lifecycle hooks (to be overridden in subclasses)
    
    def after_create(self, db: Session, obj: ModelType) -> None:
        """
        Hook called after entity creation.
        Override in subclasses for custom logic.
        
        Args:
            db: Database session
            obj: Created entity
        """
        pass
    
    def after_update(self, db: Session, obj: ModelType) -> None:
        """
        Hook called after entity update.
        Override in subclasses for custom logic.
        
        Args:
            db: Database session
            obj: Updated entity
        """
        pass
    
    def after_delete(self, db: Session, obj: ModelType) -> None:
        """
        Hook called after entity deletion.
        Override in subclasses for custom logic.
        
        Args:
            db: Database session
            obj: Deleted entity
        """
        pass
