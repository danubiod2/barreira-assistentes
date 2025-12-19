"""
API endpoints for Flow management.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from app.api.deps import get_db
from app.services.flow_service import flow_service
from app.schemas.flow import FlowCreate, FlowUpdate, FlowResponse, FlowExecute
from app.core.exceptions import NotFoundException, ValidationException

router = APIRouter()


@router.get("/", response_model=List[FlowResponse])
def list_flows(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    status: Optional[str] = None,
    created_by: Optional[str] = None,
    sort_by: Optional[str] = "created_at",
    sort_desc: bool = True,
    db: Session = Depends(get_db)
):
    """
    List all flows with pagination and filtering.
    """
    try:
        filters = {}
        if status:
            filters["status"] = status
        if created_by:
            filters["created_by"] = created_by
        
        flows = flow_service.get_all(
            db,
            skip=skip,
            limit=limit,
            filters=filters,
            sort_by=sort_by,
            sort_desc=sort_desc
        )
        return flows
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/", response_model=FlowResponse, status_code=201)
def create_flow(
    flow_in: FlowCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new flow.
    """
    try:
        flow = flow_service.create(db, obj_in=flow_in)
        return flow
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{flow_id}", response_model=FlowResponse)
def get_flow(
    flow_id: str,
    db: Session = Depends(get_db)
):
    """
    Get a specific flow by ID.
    """
    try:
        flow = flow_service.get_by_id_or_404(db, flow_id)
        return flow
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{flow_id}", response_model=FlowResponse)
def update_flow(
    flow_id: str,
    flow_in: FlowUpdate,
    db: Session = Depends(get_db)
):
    """
    Update an existing flow.
    """
    try:
        flow = flow_service.update(db, id=flow_id, obj_in=flow_in)
        return flow
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{flow_id}", response_model=FlowResponse)
def delete_flow(
    flow_id: str,
    db: Session = Depends(get_db)
):
    """
    Delete a flow.
    """
    try:
        flow = flow_service.delete(db, id=flow_id)
        return flow
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{flow_id}/execute", response_model=Dict[str, Any])
def execute_flow(
    flow_id: str,
    execute_data: FlowExecute,
    db: Session = Depends(get_db)
):
    """
    Execute a flow for a conversation.
    """
    try:
        result = flow_service.execute_flow(
            db,
            id=flow_id,
            conversation_id=execute_data.conversation_id,
            initial_data=execute_data.initial_data
        )
        return result
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{flow_id}/analytics", response_model=Dict[str, Any])
def get_flow_analytics(
    flow_id: str,
    db: Session = Depends(get_db)
):
    """
    Get analytics for a flow.
    """
    try:
        analytics = flow_service.get_analytics(db, flow_id)
        return analytics
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{flow_id}/duplicate", response_model=FlowResponse, status_code=201)
def duplicate_flow(
    flow_id: str,
    new_name: str = Query(..., min_length=1),
    db: Session = Depends(get_db)
):
    """
    Duplicate an existing flow.
    """
    try:
        flow = flow_service.duplicate_flow(db, id=flow_id, new_name=new_name)
        return flow
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
