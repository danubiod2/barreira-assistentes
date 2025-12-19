"""
Service for Department management with business logic.
"""
from sqlalchemy.orm import Session
from app.services.base_service import BaseService
from app.crud.department_crud import department_crud, DepartmentCRUD
from app.models.department import Department
from app.schemas.department import DepartmentCreate, DepartmentUpdate
from app.core.exceptions import AlreadyExistsException


class DepartmentService(BaseService[Department, DepartmentCreate, DepartmentUpdate, DepartmentCRUD]):
    """Service for Department entity with business logic."""
    
    def __init__(self):
        super().__init__(department_crud)
    
    def validate_create(self, db: Session, obj_in: DepartmentCreate) -> None:
        """Validate department before creation."""
        # Check if name already exists
        existing = self.crud.get_by_field(db, "name", obj_in.name)
        if existing:
            raise AlreadyExistsException("Department", "name", obj_in.name)


# Create singleton instance
department_service = DepartmentService()
