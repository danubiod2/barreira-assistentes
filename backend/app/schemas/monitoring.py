"""
Pydantic schemas for Monitoring.
"""
from pydantic import BaseModel
from typing import Dict, List, Optional
from datetime import datetime


class SystemHealth(BaseModel):
    """Schema for system health status."""
    status: str  # healthy, degraded, unhealthy
    uptime_seconds: float
    timestamp: datetime
    components: Dict[str, str]  # component_name: status


class DatabaseMetrics(BaseModel):
    """Schema for database metrics."""
    connection_pool_size: int
    active_connections: int
    idle_connections: int
    total_queries: int
    slow_queries: int
    database_size_mb: float


class APIMetrics(BaseModel):
    """Schema for API metrics."""
    total_requests: int
    requests_per_minute: float
    average_response_time_ms: float
    error_rate: float
    endpoints_called: Dict[str, int]


class WebSocketMetrics(BaseModel):
    """Schema for WebSocket metrics."""
    total_connections: int
    active_conversations: int
    active_users: int
    messages_sent: int
    messages_received: int


class SystemMetrics(BaseModel):
    """Schema for complete system metrics."""
    cpu_usage_percent: float
    memory_usage_percent: float
    disk_usage_percent: float
    network_io_mb: Dict[str, float]  # sent, received


class MonitoringResponse(BaseModel):
    """Schema for monitoring response."""
    health: SystemHealth
    database: Optional[DatabaseMetrics] = None
    api: Optional[APIMetrics] = None
    websocket: Optional[WebSocketMetrics] = None
    system: Optional[SystemMetrics] = None


class ErrorLog(BaseModel):
    """Schema for error log entry."""
    timestamp: datetime
    level: str
    message: str
    endpoint: Optional[str] = None
    user_id: Optional[str] = None
    stack_trace: Optional[str] = None
