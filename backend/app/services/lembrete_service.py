"""
Service for Lembrete (Reminder) management with business logic.
"""
from sqlalchemy.orm import Session
from datetime import date, datetime, timedelta
from typing import List
from app.services.base_service import BaseService
from app.crud.lembrete_crud import lembrete_crud, LembreteCRUD
from app.models.lembrete import Lembrete
from app.schemas.lembrete import LembreteCreate, LembreteUpdate
from app.core.exceptions import ValidationException


class LembreteService(BaseService[Lembrete, LembreteCreate, LembreteUpdate, LembreteCRUD]):
    """Service for Lembrete entity with business logic."""
    
    def __init__(self):
        super().__init__(lembrete_crud)
    
    def validate_create(self, db: Session, obj_in: LembreteCreate) -> None:
        """Validate lembrete before creation."""
        # Validate due date is not in the past
        if obj_in.data_vencimento < date.today():
            raise ValidationException("Data de vencimento não pode ser no passado")
    
    def get_upcoming(self, db: Session, days: int = 7) -> List[Lembrete]:
        """Get upcoming reminders for the next N days."""
        try:
            end_date = date.today() + timedelta(days=days)
            filters = {
                "status": "pendente"
            }
            
            all_pending = self.crud.get_multi(db, filters=filters, limit=1000)
            
            # Filter by date range
            upcoming = [
                lembrete for lembrete in all_pending
                if date.today() <= lembrete.data_vencimento <= end_date
            ]
            
            return upcoming
        except Exception as e:
            self.logger.error(f"Error getting upcoming lembretes: {str(e)}")
            raise
    
    def mark_complete(self, db: Session, id: str) -> Lembrete:
        """Mark a lembrete as complete."""
        try:
            lembrete = self.crud.get_or_404(db, id)
            lembrete.status = "concluido"
            db.commit()
            db.refresh(lembrete)
            return lembrete
        except Exception as e:
            self.logger.error(f"Error marking lembrete as complete: {str(e)}")
            db.rollback()
            raise


# Create singleton instance
lembrete_service = LembreteService()
