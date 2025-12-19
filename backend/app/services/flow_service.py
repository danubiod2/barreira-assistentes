"""
Service for Flow management with business logic.
"""
from sqlalchemy.orm import Session
from typing import Dict, Any
from app.services.base_service import BaseService
from app.crud.flow_crud import flow_crud, FlowCRUD
from app.models.fluxo import Fluxo
from app.schemas.flow import FlowCreate, FlowUpdate
from app.core.exceptions import ValidationException


class FlowService(BaseService[Fluxo, FlowCreate, FlowUpdate, FlowCRUD]):
    """Service for Flow entity with business logic."""
    
    def __init__(self):
        super().__init__(flow_crud)
    
    def validate_create(self, db: Session, obj_in: FlowCreate) -> None:
        """Validate flow before creation."""
        # Validate flow name is unique
        existing = self.crud.get_by_field(db, "name", obj_in.name)
        if existing:
            raise ValidationException(f"Flow com nome '{obj_in.name}' já existe")
    
    def duplicate_flow(self, db: Session, id: str, new_name: str) -> Fluxo:
        """Duplicate an existing flow."""
        try:
            original = self.crud.get_or_404(db, id)
            
            # Create new flow with copied data
            flow_data = FlowCreate(
                name=new_name,
                description=f"Cópia de {original.name}",
                status=original.status,
                ezflow_data=original.ezflow_data,
                node_count=original.node_count,
                created_by=original.created_by
            )
            
            return self.create(db, obj_in=flow_data)
        except Exception as e:
            self.logger.error(f"Error duplicating flow: {str(e)}")
            raise
    
    def execute_flow(self, db: Session, id: str, conversation_id: str, initial_data: Dict[str, Any] = None) -> Dict[str, Any]:
        """Execute a flow for a conversation."""
        try:
            flow = self.crud.get_or_404(db, id)
            
            # TODO: Implement actual flow execution logic
            # This is a placeholder
            result = {
                "flow_id": flow.id,
                "conversation_id": conversation_id,
                "status": "executed",
                "message": "Flow execution not yet implemented"
            }
            
            return result
        except Exception as e:
            self.logger.error(f"Error executing flow: {str(e)}")
            raise
    
    def get_analytics(self, db: Session, id: str) -> Dict[str, Any]:
        """Get analytics for a flow."""
        try:
            flow = self.crud.get_or_404(db, id)
            
            # TODO: Implement actual analytics from flow_executions table
            # This is a placeholder
            analytics = {
                "flow_id": flow.id,
                "flow_name": flow.name,
                "total_executions": 0,
                "successful_executions": 0,
                "failed_executions": 0,
                "average_duration": 0.0,
                "last_execution": None
            }
            
            return analytics
        except Exception as e:
            self.logger.error(f"Error getting flow analytics: {str(e)}")
            raise


# Create singleton instance
flow_service = FlowService()
