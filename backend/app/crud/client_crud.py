"""
CRUD operations for Client entity.
"""
from app.crud.base_crud import BaseCRUD
from app.models.cliente import Cliente
from app.schemas.client import ClientCreate, ClientUpdate


class ClientCRUD(BaseCRUD[Cliente, ClientCreate, ClientUpdate]):
    """CRUD operations for Client."""
    
    def __init__(self):
        super().__init__(Cliente)


# Create singleton instance
client_crud = ClientCRUD()
