"""
Service for Dashboard analytics and metrics.
"""
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from datetime import datetime, timedelta
from typing import List
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.cliente import Cliente
from app.schemas.dashboard import (
    DashboardStats,
    QueueConsumptionData,
    ContactsByDayData,
    ContactsByHourData
)
import logging


class DashboardService:
    """Service for dashboard analytics."""
    
    def __init__(self):
        self.logger = logging.getLogger(self.__class__.__name__)
    
    def get_stats(self, db: Session) -> DashboardStats:
        """Get general dashboard statistics."""
        try:
            # Count total conversations
            total_conversations = db.query(Conversation).count()
            
            # Count active conversations
            active_conversations = db.query(Conversation).filter(
                Conversation.status == "ativa"
            ).count()
            
            # Count total messages
            total_messages = db.query(Message).count()
            
            # Count total clients
            total_clients = db.query(Cliente).count()
            
            # Calculate average response time (placeholder)
            average_response_time = "2.5s"
            
            return DashboardStats(
                total_conversations=total_conversations,
                active_conversations=active_conversations,
                total_messages=total_messages,
                total_clients=total_clients,
                average_response_time=average_response_time
            )
        except Exception as e:
            self.logger.error(f"Error getting dashboard stats: {str(e)}")
            # Return default stats on error
            return DashboardStats(
                total_conversations=0,
                active_conversations=0,
                total_messages=0,
                total_clients=0,
                average_response_time="0s"
            )
    
    def get_queue_consumption(self, db: Session) -> List[QueueConsumptionData]:
        """Get queue consumption data for chart."""
        # Sample data - replace with real query
        return [
            QueueConsumptionData(name="Departamento Vendas", value=1431),
            QueueConsumptionData(name="Legal", value=892),
            QueueConsumptionData(name="Suporte", value=673),
            QueueConsumptionData(name="Financeiro", value=652),
            QueueConsumptionData(name="RH", value=431),
            QueueConsumptionData(name="Geral", value=387),
            QueueConsumptionData(name="Suporte Administrativo", value=191),
            QueueConsumptionData(name="Jurídico/Contratos", value=167),
            QueueConsumptionData(name="Outros Atendimentos", value=0)
        ]
    
    def get_contacts_by_day(self, db: Session) -> List[ContactsByDayData]:
        """Get contacts by day data for chart."""
        # Sample data - replace with real query
        data = []
        for day in range(1, 20):
            data.append(ContactsByDayData(
                day=str(day),
                aberto=0 if day % 7 == 0 else (day * 3) % 70,
                resgatado=0
            ))
        return data
    
    def get_contacts_by_hour(self, db: Session) -> List[ContactsByHourData]:
        """Get contacts by hour data for chart."""
        # Sample data - replace with real query
        data = []
        for hour in range(24):
            hour_str = f"{hour:02d}:00"
            # Simulate business hours activity
            aberto = 0
            if 7 <= hour <= 18:
                aberto = (hour * 5) % 80
            data.append(ContactsByHourData(
                hour=hour_str,
                aberto=aberto,
                resgatado=0
            ))
        return data


# Create singleton instance
dashboard_service = DashboardService()
