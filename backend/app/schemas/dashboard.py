"""
Pydantic schemas for Dashboard data.
"""
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class DashboardStats(BaseModel):
    """Schema for dashboard statistics."""
    total_conversations: int
    active_conversations: int
    total_messages: int
    total_clients: int
    average_response_time: str


class QueueConsumptionData(BaseModel):
    """Schema for queue consumption chart data."""
    name: str
    value: int


class ContactsByDayData(BaseModel):
    """Schema for contacts by day chart data."""
    day: str
    aberto: int
    resgatado: int


class ContactsByHourData(BaseModel):
    """Schema for contacts by hour chart data."""
    hour: str
    aberto: int
    resgatado: int


class DashboardCharts(BaseModel):
    """Schema for all dashboard charts."""
    queue_consumption: List[QueueConsumptionData]
    contacts_by_day: List[ContactsByDayData]
    contacts_by_hour: List[ContactsByHourData]


class RecentActivity(BaseModel):
    """Schema for recent activity item."""
    id: str
    type: str  # message, conversation, client, etc.
    description: str
    timestamp: datetime
    user: Optional[str] = None
