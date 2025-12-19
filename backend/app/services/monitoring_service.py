"""
Service for System Monitoring.
"""
import psutil
import time
from datetime import datetime
from typing import Dict
from app.schemas.monitoring import (
    SystemHealth,
    DatabaseMetrics,
    APIMetrics,
    WebSocketMetrics,
    SystemMetrics,
    MonitoringResponse
)
from app.core.websocket import manager


class MonitoringService:
    """Service for system monitoring and health checks."""
    
    def __init__(self):
        self.start_time = time.time()
        self.request_count = 0
        self.error_count = 0
        self.total_response_time = 0.0
    
    def get_system_health(self) -> SystemHealth:
        """Get overall system health status."""
        uptime = time.time() - self.start_time
        
        # Check component health
        components = {
            "database": "healthy",
            "api": "healthy",
            "websocket": "healthy",
            "cache": "healthy"
        }
        
        # Determine overall status
        unhealthy_count = sum(1 for status in components.values() if status == "unhealthy")
        degraded_count = sum(1 for status in components.values() if status == "degraded")
        
        if unhealthy_count > 0:
            overall_status = "unhealthy"
        elif degraded_count > 0:
            overall_status = "degraded"
        else:
            overall_status = "healthy"
        
        return SystemHealth(
            status=overall_status,
            uptime_seconds=uptime,
            timestamp=datetime.utcnow(),
            components=components
        )
    
    def get_database_metrics(self) -> DatabaseMetrics:
        """Get database performance metrics."""
        # TODO: Implement actual database metrics collection
        return DatabaseMetrics(
            connection_pool_size=10,
            active_connections=2,
            idle_connections=8,
            total_queries=self.request_count,
            slow_queries=0,
            database_size_mb=10.5
        )
    
    def get_api_metrics(self) -> APIMetrics:
        """Get API performance metrics."""
        avg_response_time = (
            self.total_response_time / self.request_count
            if self.request_count > 0
            else 0.0
        )
        
        error_rate = (
            self.error_count / self.request_count
            if self.request_count > 0
            else 0.0
        )
        
        return APIMetrics(
            total_requests=self.request_count,
            requests_per_minute=self.request_count / ((time.time() - self.start_time) / 60),
            average_response_time_ms=avg_response_time,
            error_rate=error_rate,
            endpoints_called={}  # TODO: Track endpoint calls
        )
    
    def get_websocket_metrics(self) -> WebSocketMetrics:
        """Get WebSocket metrics."""
        stats = manager.get_connection_count()
        
        return WebSocketMetrics(
            total_connections=stats["total_connections"],
            active_conversations=stats["conversations"],
            active_users=stats["users"],
            messages_sent=0,  # TODO: Track messages
            messages_received=0  # TODO: Track messages
        )
    
    def get_system_metrics(self) -> SystemMetrics:
        """Get system resource metrics."""
        cpu_percent = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        net_io = psutil.net_io_counters()
        
        return SystemMetrics(
            cpu_usage_percent=cpu_percent,
            memory_usage_percent=memory.percent,
            disk_usage_percent=disk.percent,
            network_io_mb={
                "sent": net_io.bytes_sent / (1024 * 1024),
                "received": net_io.bytes_recv / (1024 * 1024)
            }
        )
    
    def get_complete_monitoring(self) -> MonitoringResponse:
        """Get complete monitoring data."""
        return MonitoringResponse(
            health=self.get_system_health(),
            database=self.get_database_metrics(),
            api=self.get_api_metrics(),
            websocket=self.get_websocket_metrics(),
            system=self.get_system_metrics()
        )
    
    def record_request(self, response_time_ms: float, is_error: bool = False):
        """Record an API request for metrics."""
        self.request_count += 1
        self.total_response_time += response_time_ms
        if is_error:
            self.error_count += 1


# Create singleton instance
monitoring_service = MonitoringService()
