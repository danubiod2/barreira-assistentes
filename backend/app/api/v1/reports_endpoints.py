"""
API endpoints for Reports generation.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import date, timedelta
from app.api.deps import get_db
from app.services.report_service import report_service
from app.schemas.report import (
    ConversationReportData,
    ClientReportData,
    PerformanceReportData
)

router = APIRouter()


@router.get("/conversations", response_model=ConversationReportData)
def get_conversation_report(
    start_date: date = Query(..., description="Start date for report"),
    end_date: date = Query(..., description="End date for report"),
    db: Session = Depends(get_db)
):
    """
    Generate conversation report for specified date range.
    
    Returns statistics about conversations including:
    - Total, active, and closed conversations
    - Conversations by status and department
    - Daily conversation trends
    """
    try:
        report = report_service.generate_conversation_report(db, start_date, end_date)
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/clients", response_model=ClientReportData)
def get_client_report(
    start_date: date = Query(..., description="Start date for report"),
    end_date: date = Query(..., description="End date for report"),
    db: Session = Depends(get_db)
):
    """
    Generate client report for specified date range.
    
    Returns statistics about clients including:
    - Total, active, and inactive clients
    - New clients in period
    - Clients by type and status
    """
    try:
        report = report_service.generate_client_report(db, start_date, end_date)
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/performance", response_model=PerformanceReportData)
def get_performance_report(
    start_date: date = Query(..., description="Start date for report"),
    end_date: date = Query(..., description="End date for report"),
    db: Session = Depends(get_db)
):
    """
    Generate performance report for specified date range.
    
    Returns performance metrics including:
    - Total messages
    - Average response time
    - Peak hours
    - User and department performance
    """
    try:
        report = report_service.generate_performance_report(db, start_date, end_date)
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/summary")
def get_reports_summary(
    days: int = Query(30, ge=1, le=365, description="Number of days to include"),
    db: Session = Depends(get_db)
):
    """
    Get a summary of all reports for the last N days.
    """
    try:
        end_date = date.today()
        start_date = end_date - timedelta(days=days)
        
        conversation_report = report_service.generate_conversation_report(db, start_date, end_date)
        client_report = report_service.generate_client_report(db, start_date, end_date)
        performance_report = report_service.generate_performance_report(db, start_date, end_date)
        
        return {
            "period": {
                "start_date": start_date.isoformat(),
                "end_date": end_date.isoformat(),
                "days": days
            },
            "conversations": conversation_report.model_dump(),
            "clients": client_report.model_dump(),
            "performance": performance_report.model_dump()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
