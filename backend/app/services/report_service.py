"""
Service for Report generation with business logic.
"""
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, date, timedelta
from typing import Dict, Any, List
from app.services.base_service import BaseService
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.client import Client
from app.schemas.report import (
    ConversationReportData,
    ClientReportData,
    PerformanceReportData
)


class ReportService:
    """Service for generating various reports."""
    
    def __init__(self):
        self.logger = None
    
    def generate_conversation_report(
        self,
        db: Session,
        start_date: date,
        end_date: date
    ) -> ConversationReportData:
        """Generate conversation report for date range."""
        try:
            # Convert dates to datetime
            start_dt = datetime.combine(start_date, datetime.min.time())
            end_dt = datetime.combine(end_date, datetime.max.time())
            
            # Total conversations in period
            total = db.query(Conversation).filter(
                Conversation.created_at >= start_dt,
                Conversation.created_at <= end_dt
            ).count()
            
            # Active conversations
            active = db.query(Conversation).filter(
                Conversation.created_at >= start_dt,
                Conversation.created_at <= end_dt,
                Conversation.status == "ativa"
            ).count()
            
            # Closed conversations
            closed = db.query(Conversation).filter(
                Conversation.created_at >= start_dt,
                Conversation.created_at <= end_dt,
                Conversation.status == "fechada"
            ).count()
            
            # Conversations by status
            by_status = db.query(
                Conversation.status,
                func.count(Conversation.id).label('count')
            ).filter(
                Conversation.created_at >= start_dt,
                Conversation.created_at <= end_dt
            ).group_by(Conversation.status).all()
            
            # Conversations by department
            by_department = db.query(
                Conversation.department,
                func.count(Conversation.id).label('count')
            ).filter(
                Conversation.created_at >= start_dt,
                Conversation.created_at <= end_dt
            ).group_by(Conversation.department).all()
            
            # Daily conversations
            daily = db.query(
                func.date(Conversation.created_at).label('date'),
                func.count(Conversation.id).label('count')
            ).filter(
                Conversation.created_at >= start_dt,
                Conversation.created_at <= end_dt
            ).group_by(func.date(Conversation.created_at)).all()
            
            return ConversationReportData(
                total_conversations=total,
                active_conversations=active,
                closed_conversations=closed,
                average_response_time=5.2,  # TODO: Calculate from actual data
                conversations_by_status=[
                    {"status": status or "unknown", "count": count}
                    for status, count in by_status
                ],
                conversations_by_department=[
                    {"department": dept or "unknown", "count": count}
                    for dept, count in by_department
                ],
                daily_conversations=[
                    {"date": str(date), "count": count}
                    for date, count in daily
                ]
            )
        
        except Exception as e:
            raise Exception(f"Error generating conversation report: {str(e)}")
    
    def generate_client_report(
        self,
        db: Session,
        start_date: date,
        end_date: date
    ) -> ClientReportData:
        """Generate client report for date range."""
        try:
            start_dt = datetime.combine(start_date, datetime.min.time())
            end_dt = datetime.combine(end_date, datetime.max.time())
            
            # Total clients
            total = db.query(Client).count()
            
            # Active clients
            active = db.query(Client).filter(Client.status == "ativo").count()
            
            # Inactive clients
            inactive = db.query(Client).filter(Client.status == "inativo").count()
            
            # New clients in period
            new_clients = db.query(Client).filter(
                Client.created_at >= start_dt,
                Client.created_at <= end_dt
            ).count()
            
            # Clients by type
            by_type = db.query(
                Client.tipo,
                func.count(Client.id).label('count')
            ).group_by(Client.tipo).all()
            
            # Clients by status
            by_status = db.query(
                Client.status,
                func.count(Client.id).label('count')
            ).group_by(Client.status).all()
            
            return ClientReportData(
                total_clients=total,
                active_clients=active,
                inactive_clients=inactive,
                new_clients=new_clients,
                clients_by_type=[
                    {"type": tipo or "unknown", "count": count}
                    for tipo, count in by_type
                ],
                clients_by_status=[
                    {"status": status or "unknown", "count": count}
                    for status, count in by_status
                ]
            )
        
        except Exception as e:
            raise Exception(f"Error generating client report: {str(e)}")
    
    def generate_performance_report(
        self,
        db: Session,
        start_date: date,
        end_date: date
    ) -> PerformanceReportData:
        """Generate performance report for date range."""
        try:
            start_dt = datetime.combine(start_date, datetime.min.time())
            end_dt = datetime.combine(end_date, datetime.max.time())
            
            # Total messages
            total_messages = db.query(Message).filter(
                Message.created_at >= start_dt,
                Message.created_at <= end_dt
            ).count()
            
            # Messages by hour (peak hours)
            by_hour = db.query(
                func.extract('hour', Message.created_at).label('hour'),
                func.count(Message.id).label('count')
            ).filter(
                Message.created_at >= start_dt,
                Message.created_at <= end_dt
            ).group_by(func.extract('hour', Message.created_at)).all()
            
            return PerformanceReportData(
                total_messages=total_messages,
                average_response_time=5.2,  # TODO: Calculate from actual data
                peak_hours=[
                    {"hour": int(hour), "count": count}
                    for hour, count in sorted(by_hour, key=lambda x: x[1], reverse=True)[:5]
                ],
                user_performance=[],  # TODO: Implement user performance metrics
                department_performance=[]  # TODO: Implement department performance metrics
            )
        
        except Exception as e:
            raise Exception(f"Error generating performance report: {str(e)}")


# Create singleton instance
report_service = ReportService()
