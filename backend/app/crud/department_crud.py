"""
CRUD operations for Department entity.
"""
from app.crud.base_crud import BaseCRUD
from app.models.department import Department
from app.schemas.department import DepartmentCreate, DepartmentUpdate


class DepartmentCRUD(BaseCRUD[Department, DepartmentCreate, DepartmentUpdate]):
    """CRUD operations for Department."""
    
    def __init__(self):
        super().__init__(Department)


# Create singleton instance
department_crud = DepartmentCRUD()
