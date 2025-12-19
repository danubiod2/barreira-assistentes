"""
CRUD operations for Lembrete entity.
"""
from app.crud.base_crud import BaseCRUD
from app.models.lembrete import Lembrete
from app.schemas.lembrete import LembreteCreate, LembreteUpdate


class LembreteCRUD(BaseCRUD[Lembrete, LembreteCreate, LembreteUpdate]):
    """CRUD operations for Lembrete."""
    
    def __init__(self):
        super().__init__(Lembrete)


# Create singleton instance
lembrete_crud = LembreteCRUD()
