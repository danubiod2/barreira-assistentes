"""
Base CRUD class with generic operations for database models.
"""
from typing import Generic, TypeVar, Type, Optional, List, Any, Dict
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, asc
from pydantic import BaseModel
from app.models.base_model import BaseModel as DBBaseModel
from app.core.exceptions import NotFoundException


ModelType = TypeVar("ModelType", bound=DBBaseModel)
CreateSchemaType = TypeVar("CreateSchemaType", bound=BaseModel)
UpdateSchemaType = TypeVar("UpdateSchemaType", bound=BaseModel)


class BaseCRUD(Generic[ModelType, CreateSchemaType, UpdateSchemaType]):
    """
    Base CRUD class with generic database operations.
    
    Provides common CRUD operations for all models:
    - Create
    - Read (get, get_multi, get_by_field)
    - Update
    - Delete (hard and soft delete)
    - Pagination
    - Filtering
    - Sorting
    """
    
    def __init__(self, model: Type[ModelType]):
        """
        Initialize CRUD object with model class.
        
        Args:
            model: SQLAlchemy model class
        """
        self.model = model
    
    def get(self, db: Session, id: str) -> Optional[ModelType]:
        """
        Get a single record by ID.
        
        Args:
            db: Database session
            id: Record ID
            
        Returns:
            Model instance or None
        """
        return db.query(self.model).filter(self.model.id == id).first()
    
    def get_or_404(self, db: Session, id: str) -> ModelType:
        """
        Get a single record by ID or raise 404.
        
        Args:
            db: Database session
            id: Record ID
            
        Returns:
            Model instance
            
        Raises:
            NotFoundException: If record not found
        """
        obj = self.get(db, id)
        if not obj:
            raise NotFoundException(self.model.__name__, id)
        return obj
    
    def get_multi(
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
        Get multiple records with pagination, filtering, and sorting.
        
        Args:
            db: Database session
            skip: Number of records to skip
            limit: Maximum number of records to return
            filters: Dictionary of field:value pairs to filter by
            sort_by: Field name to sort by
            sort_desc: Sort in descending order if True
            
        Returns:
            List of model instances
        """
        query = db.query(self.model)
        
        # Apply filters
        if filters:
            filter_conditions = []
            for field, value in filters.items():
                if hasattr(self.model, field):
                    if isinstance(value, list):
                        filter_conditions.append(getattr(self.model, field).in_(value))
                    else:
                        filter_conditions.append(getattr(self.model, field) == value)
            if filter_conditions:
                query = query.filter(and_(*filter_conditions))
        
        # Apply sorting
        if sort_by and hasattr(self.model, sort_by):
            order_func = desc if sort_desc else asc
            query = query.order_by(order_func(getattr(self.model, sort_by)))
        
        return query.offset(skip).limit(limit).all()
    
    def get_by_field(self, db: Session, field: str, value: Any) -> Optional[ModelType]:
        """
        Get a single record by a specific field value.
        
        Args:
            db: Database session
            field: Field name
            value: Field value
            
        Returns:
            Model instance or None
        """
        if not hasattr(self.model, field):
            return None
        return db.query(self.model).filter(getattr(self.model, field) == value).first()
    
    def create(self, db: Session, *, obj_in: CreateSchemaType) -> ModelType:
        """
        Create a new record.
        
        Args:
            db: Database session
            obj_in: Pydantic schema with creation data
            
        Returns:
            Created model instance
        """
        obj_in_data = obj_in.model_dump() if hasattr(obj_in, 'model_dump') else obj_in.dict()
        db_obj = self.model(**obj_in_data)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
    
    def update(
        self,
        db: Session,
        *,
        db_obj: ModelType,
        obj_in: UpdateSchemaType | Dict[str, Any]
    ) -> ModelType:
        """
        Update an existing record.
        
        Args:
            db: Database session
            db_obj: Existing model instance
            obj_in: Pydantic schema or dict with update data
            
        Returns:
            Updated model instance
        """
        if isinstance(obj_in, dict):
            update_data = obj_in
        else:
            update_data = obj_in.model_dump(exclude_unset=True) if hasattr(obj_in, 'model_dump') else obj_in.dict(exclude_unset=True)
        
        for field, value in update_data.items():
            if hasattr(db_obj, field):
                setattr(db_obj, field, value)
        
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
    
    def delete(self, db: Session, *, id: str) -> ModelType:
        """
        Hard delete a record.
        
        Args:
            db: Database session
            id: Record ID
            
        Returns:
            Deleted model instance
        """
        obj = self.get_or_404(db, id)
        db.delete(obj)
        db.commit()
        return obj
    
    def soft_delete(self, db: Session, *, id: str) -> ModelType:
        """
        Soft delete a record (mark as deleted).
        
        Args:
            db: Database session
            id: Record ID
            
        Returns:
            Soft-deleted model instance
        """
        obj = self.get_or_404(db, id)
        if hasattr(obj, 'soft_delete'):
            obj.soft_delete()
            db.add(obj)
            db.commit()
            db.refresh(obj)
        return obj
    
    def count(self, db: Session, filters: Optional[Dict[str, Any]] = None) -> int:
        """
        Count records with optional filtering.
        
        Args:
            db: Database session
            filters: Dictionary of field:value pairs to filter by
            
        Returns:
            Number of records
        """
        query = db.query(self.model)
        
        if filters:
            filter_conditions = []
            for field, value in filters.items():
                if hasattr(self.model, field):
                    filter_conditions.append(getattr(self.model, field) == value)
            if filter_conditions:
                query = query.filter(and_(*filter_conditions))
        
        return query.count()
    
    def exists(self, db: Session, id: str) -> bool:
        """
        Check if a record exists.
        
        Args:
            db: Database session
            id: Record ID
            
        Returns:
            True if record exists, False otherwise
        """
        return db.query(self.model).filter(self.model.id == id).first() is not None
