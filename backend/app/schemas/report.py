"""
Pydantic schemas for Reports.
"""
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime, date
from app.schemas.common import BaseResponseSchema


class ReportBase(BaseModel):
    """Base schema for Report."""
    name: str = Field(..., min_length=1, max_length=255)
    type: str = Field(..., max_length=50)  # conversations, clients, performance, etc.
    description: Optional[str] = None
    filters: Optional[Dict[str, Any]] = None


class ReportCreate(ReportBase):
    """Schema for creating a report."""
    pass


class ReportUpdate(BaseModel):
    """Schema for updating a report."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    type: Optional[str] = Field(None, max_length=50)
    description: Optional[str] = None
    filters: Optional[Dict[str, Any]] = None


class ReportResponse(ReportBase, BaseResponseSchema):
    """Schema for report response."""
    generated_at: Optional[datetime] = None
    data: Optional[Dict[str, Any]] = None
    model_config = ConfigDict(from_attributes=True)


class ReportGenerate(BaseModel):
    """Schema for generating a report."""
    start_date: date
    end_date: date
    filters: Optional[Dict[str, Any]] = None


class ConversationReportData(BaseModel):
    """Schema for conversation report data."""
    total_conversations: int
    active_conversations: int
    closed_conversations: int
    average_response_time: float
    conversations_by_status: List[Dict[str, Any]]
    conversations_by_department: List[Dict[str, Any]]
    daily_conversations: List[Dict[str, Any]]


class ClientReportData(BaseModel):
    """Schema for client report data."""
    total_clients: int
    active_clients: int
    inactive_clients: int
    new_clients: int
    clients_by_type: List[Dict[str, Any]]
    clients_by_status: List[Dict[str, Any]]


class PerformanceReportData(BaseModel):
    """Schema for performance report data."""
    total_messages: int
    average_response_time: float
    peak_hours: List[Dict[str, Any]]
    user_performance: List[Dict[str, Any]]
    department_performance: List[Dict[str, Any]]
