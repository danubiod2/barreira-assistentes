"""
Pydantic schemas for Flow entity.
"""
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from app.schemas.common import BaseResponseSchema


class FlowBase(BaseModel):
    """Base schema for Flow."""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    status: str = Field("ativo", max_length=8)
    ezflow_data: Optional[dict] = None
    node_count: int = Field(0, ge=0)


class FlowCreate(FlowBase):
    """Schema for creating a flow."""
    created_by: str


class FlowUpdate(BaseModel):
    """Schema for updating a flow."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    status: Optional[str] = Field(None, max_length=8)
    ezflow_data: Optional[dict] = None
    node_count: Optional[int] = Field(None, ge=0)


class FlowResponse(FlowBase, BaseResponseSchema):
    """Schema for flow response."""
    created_by: str
    model_config = ConfigDict(from_attributes=True)


class FlowExecute(BaseModel):
    """Schema for executing a flow."""
    conversation_id: str
    initial_data: Optional[dict] = None


class FlowAnalytics(BaseModel):
    """Schema for flow analytics."""
    total_executions: int
    successful_executions: int
    failed_executions: int
    average_duration: float
    last_execution: Optional[str] = None
