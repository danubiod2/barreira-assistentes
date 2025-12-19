"""
API endpoints for Dashboard analytics and metrics.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.api.deps import get_db
from app.services.dashboard_service import dashboard_service
from app.schemas.dashboard import (
    DashboardStats,
    QueueConsumptionData,
    ContactsByDayData,
    ContactsByHourData
)

router = APIRouter()


@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db)):
    """
    Get general dashboard statistics.
    
    Returns:
    - total_conversations: Total number of conversations
    - active_conversations: Number of active conversations
    - total_messages: Total number of messages
    - total_clients: Total number of clients
    - average_response_time: Average response time
    """
    try:
        stats = dashboard_service.get_stats(db)
        return stats
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/charts/queue-consumption", response_model=List[QueueConsumptionData])
def get_queue_consumption(db: Session = Depends(get_db)):
    """
    Get queue consumption data for chart.
    
    Returns data for horizontal bar chart showing consumption by queue/department.
    """
    try:
        data = dashboard_service.get_queue_consumption(db)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/charts/contacts-by-day", response_model=List[ContactsByDayData])
def get_contacts_by_day(db: Session = Depends(get_db)):
    """
    Get contacts by day of month data for chart.
    
    Returns data for vertical bar chart comparing "Aberto" vs "Resgatado" contacts by day.
    """
    try:
        data = dashboard_service.get_contacts_by_day(db)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/charts/contacts-by-hour", response_model=List[ContactsByHourData])
def get_contacts_by_hour(db: Session = Depends(get_db)):
    """
    Get contacts by hour of day data for chart.
    
    Returns data for vertical bar chart showing contact distribution throughout the day.
    """
    try:
        data = dashboard_service.get_contacts_by_hour(db)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
