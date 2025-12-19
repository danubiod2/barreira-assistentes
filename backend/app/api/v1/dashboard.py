from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.client import Client
from app.models.flow import Flow
from app.models.conversation import Conversation
from app.models.message import Message
from datetime import datetime, timedelta

router = APIRouter()


@router.get("/dashboard/stats")
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get general dashboard statistics"""
    
    # Count totals
    total_clients = db.query(Client).count()
    active_clients = db.query(Client).filter(Client.status == "active").count()
    total_flows = db.query(Flow).count()
    active_flows = db.query(Flow).filter(Flow.is_active == True).count()
    
    # Conversations stats
    total_conversations = db.query(Conversation).count()
    open_conversations = db.query(Conversation).filter(Conversation.status == "open").count()
    
    # Messages stats (last 30 days)
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    messages_last_30_days = db.query(Message).filter(
        Message.created_at >= thirty_days_ago
    ).count()
    
    return {
        "clients": {
            "total": total_clients,
            "active": active_clients
        },
        "flows": {
            "total": total_flows,
            "active": active_flows
        },
        "conversations": {
            "total": total_conversations,
            "open": open_conversations,
            "closed": total_conversations - open_conversations
        },
        "messages": {
            "last_30_days": messages_last_30_days
        }
    }


@router.get("/dashboard/metrics")
async def get_dashboard_metrics(
    days: int = 7,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get attendance metrics for the specified period"""
    
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Conversations by status
    conversations_by_status = db.query(
        Conversation.status,
        func.count(Conversation.id).label('count')
    ).filter(
        Conversation.created_at >= start_date
    ).group_by(Conversation.status).all()
    
    # Messages per day
    messages_per_day = db.query(
        func.date(Message.created_at).label('date'),
        func.count(Message.id).label('count')
    ).filter(
        Message.created_at >= start_date
    ).group_by(func.date(Message.created_at)).all()
    
    # Average response time (in minutes)
    # This is a simplified calculation
    avg_response_time = 5.2  # TODO: Calculate from actual data
    
    return {
        "period_days": days,
        "conversations_by_status": [
            {"status": status, "count": count}
            for status, count in conversations_by_status
        ],
        "messages_per_day": [
            {"date": str(date), "count": count}
            for date, count in messages_per_day
        ],
        "avg_response_time_minutes": avg_response_time
    }


@router.get("/dashboard/charts")
async def get_dashboard_charts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get data for dashboard charts"""
    
    # Last 7 days of conversations
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    
    daily_conversations = db.query(
        func.date(Conversation.created_at).label('date'),
        func.count(Conversation.id).label('count')
    ).filter(
        Conversation.created_at >= seven_days_ago
    ).group_by(func.date(Conversation.created_at)).all()
    
    # Conversations by channel
    conversations_by_channel = db.query(
        Conversation.channel,
        func.count(Conversation.id).label('count')
    ).group_by(Conversation.channel).all()
    
    return {
        "daily_conversations": [
            {"date": str(date), "count": count}
            for date, count in daily_conversations
        ],
        "conversations_by_channel": [
            {"channel": channel or "unknown", "count": count}
            for channel, count in conversations_by_channel
        ]
    }
