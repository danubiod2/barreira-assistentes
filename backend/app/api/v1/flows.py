from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from app.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.flow import Flow
from datetime import datetime

router = APIRouter()


# Pydantic schemas
class FlowCreate(BaseModel):
    name: str
    description: Optional[str] = None
    trigger_type: str  # keyword, time, manual, webhook
    trigger_value: Optional[str] = None
    steps: List[Dict[str, Any]] = []
    is_active: bool = True


class FlowUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    trigger_type: Optional[str] = None
    trigger_value: Optional[str] = None
    steps: Optional[List[Dict[str, Any]]] = None
    is_active: Optional[bool] = None


class FlowResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    trigger_type: str
    trigger_value: Optional[str]
    steps: List[Dict[str, Any]]
    is_active: bool
    created_by: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True


# Endpoints
@router.get("/flows", response_model=List[FlowResponse])
async def list_flows(
    skip: int = 0,
    limit: int = 100,
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all flows"""
    query = db.query(Flow)
    
    if is_active is not None:
        query = query.filter(Flow.is_active == is_active)
    
    flows = query.offset(skip).limit(limit).all()
    return flows


@router.get("/flows/{flow_id}", response_model=FlowResponse)
async def get_flow(
    flow_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific flow by ID"""
    flow = db.query(Flow).filter(Flow.id == flow_id).first()
    if not flow:
        raise HTTPException(status_code=404, detail="Flow not found")
    return flow


@router.post("/flows", response_model=FlowResponse)
async def create_flow(
    flow_data: FlowCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new flow"""
    flow = Flow(
        **flow_data.dict(),
        created_by=current_user.id
    )
    db.add(flow)
    db.commit()
    db.refresh(flow)
    return flow


@router.put("/flows/{flow_id}", response_model=FlowResponse)
async def update_flow(
    flow_id: str,
    flow_data: FlowUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a flow"""
    flow = db.query(Flow).filter(Flow.id == flow_id).first()
    if not flow:
        raise HTTPException(status_code=404, detail="Flow not found")
    
    update_data = flow_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(flow, field, value)
    
    db.commit()
    db.refresh(flow)
    return flow


@router.delete("/flows/{flow_id}")
async def delete_flow(
    flow_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a flow"""
    flow = db.query(Flow).filter(Flow.id == flow_id).first()
    if not flow:
        raise HTTPException(status_code=404, detail="Flow not found")
    
    db.delete(flow)
    db.commit()
    return {"message": "Flow deleted successfully"}


@router.post("/flows/{flow_id}/activate")
async def toggle_flow_activation(
    flow_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Activate or deactivate a flow"""
    flow = db.query(Flow).filter(Flow.id == flow_id).first()
    if not flow:
        raise HTTPException(status_code=404, detail="Flow not found")
    
    flow.is_active = not flow.is_active
    db.commit()
    db.refresh(flow)
    
    return {
        "message": f"Flow {'activated' if flow.is_active else 'deactivated'} successfully",
        "is_active": flow.is_active
    }


@router.post("/flows/{flow_id}/test")
async def test_flow(
    flow_id: str,
    test_data: Dict[str, Any] = {},
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Test a flow with sample data"""
    flow = db.query(Flow).filter(Flow.id == flow_id).first()
    if not flow:
        raise HTTPException(status_code=404, detail="Flow not found")
    
    # TODO: Implement actual flow execution logic
    return {
        "success": True,
        "message": "Flow test executed successfully",
        "flow_id": flow_id,
        "steps_executed": len(flow.steps),
        "test_data": test_data
    }
