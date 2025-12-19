"""
API endpoints for System Monitoring.
"""
from fastapi import APIRouter, HTTPException
from app.services.monitoring_service import monitoring_service
from app.schemas.monitoring import (
    SystemHealth,
    DatabaseMetrics,
    APIMetrics,
    WebSocketMetrics,
    SystemMetrics,
    MonitoringResponse
)

router = APIRouter()


@router.get("/health", response_model=SystemHealth)
def get_health():
    """
    Get system health status.
    
    Returns overall health and status of all components.
    """
    try:
        return monitoring_service.get_system_health()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/metrics/database", response_model=DatabaseMetrics)
def get_database_metrics():
    """
    Get database performance metrics.
    
    Returns connection pool stats, query counts, and database size.
    """
    try:
        return monitoring_service.get_database_metrics()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/metrics/api", response_model=APIMetrics)
def get_api_metrics():
    """
    Get API performance metrics.
    
    Returns request counts, response times, and error rates.
    """
    try:
        return monitoring_service.get_api_metrics()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/metrics/websocket", response_model=WebSocketMetrics)
def get_websocket_metrics():
    """
    Get WebSocket metrics.
    
    Returns active connections and message counts.
    """
    try:
        return monitoring_service.get_websocket_metrics()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/metrics/system", response_model=SystemMetrics)
def get_system_metrics():
    """
    Get system resource metrics.
    
    Returns CPU, memory, disk, and network usage.
    """
    try:
        return monitoring_service.get_system_metrics()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/", response_model=MonitoringResponse)
def get_complete_monitoring():
    """
    Get complete monitoring data.
    
    Returns all health checks and metrics in one response.
    """
    try:
        return monitoring_service.get_complete_monitoring()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/ping")
def ping():
    """Simple ping endpoint for uptime checks."""
    return {"status": "ok", "message": "pong"}
