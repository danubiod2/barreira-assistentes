"""
Service for Client management with business logic.
"""
from sqlalchemy.orm import Session
from app.services.base_service import BaseService
from app.crud.client_crud import client_crud, ClientCRUD
from app.models.cliente import Cliente
from app.schemas.client import ClientCreate, ClientUpdate
from app.core.exceptions import AlreadyExistsException, ValidationException


class ClientService(BaseService[Cliente, ClientCreate, ClientUpdate, ClientCRUD]):
    """Service for Client entity with business logic."""
    
    def __init__(self):
        super().__init__(client_crud)
    
    def validate_create(self, db: Session, obj_in: ClientCreate) -> None:
        """Validate client before creation."""
        # Check if email already exists
        if obj_in.email:
            existing = self.crud.get_by_field(db, "email", obj_in.email)
            if existing:
                raise AlreadyExistsException("Client", "email", obj_in.email)
        
        # Check if CPF/CNPJ already exists
        if obj_in.cpf_cnpj:
            existing = self.crud.get_by_field(db, "cpf_cnpj", obj_in.cpf_cnpj)
            if existing:
                raise AlreadyExistsException("Client", "cpf_cnpj", obj_in.cpf_cnpj)
    
    def validate_update(self, db: Session, db_obj: Cliente, obj_in: ClientUpdate) -> None:
        """Validate client before update."""
        # Check if email is being changed and already exists
        if obj_in.email and obj_in.email != db_obj.email:
            existing = self.crud.get_by_field(db, "email", obj_in.email)
            if existing and existing.id != db_obj.id:
                raise AlreadyExistsException("Client", "email", obj_in.email)


# Create singleton instance
client_service = ClientService()
