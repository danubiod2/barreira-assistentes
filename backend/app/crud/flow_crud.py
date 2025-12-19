"""
CRUD operations for Flow entity.
"""
from app.crud.base_crud import BaseCRUD
from app.models.fluxo import Fluxo
from app.schemas.flow import FlowCreate, FlowUpdate


class FlowCRUD(BaseCRUD[Fluxo, FlowCreate, FlowUpdate]):
    """CRUD operations for Flow."""
    
    def __init__(self):
        super().__init__(Fluxo)


# Create singleton instance
flow_crud = FlowCRUD()
