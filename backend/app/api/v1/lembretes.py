"""
API endpoints for Lembrete (Reminder) management.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.api.deps import get_db
from app.services.lembrete_service import lembrete_service
from app.schemas.lembrete import LembreteCreate, LembreteUpdate, LembreteResponse
from app.core.exceptions import NotFoundException, ValidationException

router = APIRouter()


@router.get("/", response_model=List[LembreteResponse])
def list_lembretes(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    status: Optional[str] = None,
    urgencia: Optional[str] = None,
    cliente_id: Optional[str] = None,
    sort_by: Optional[str] = "data_vencimento",
    sort_desc: bool = False,
    db: Session = Depends(get_db)
):
    """
    List all lembretes with pagination and filtering.
    """
    try:
        filters = {}
        if status:
            filters["status"] = status
        if urgencia:
            filters["urgencia"] = urgencia
        if cliente_id:
            filters["cliente_id"] = cliente_id
        
        lembretes = lembrete_service.get_all(
            db,
            skip=skip,
            limit=limit,
            filters=filters,
            sort_by=sort_by,
            sort_desc=sort_desc
        )
        return lembretes
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/upcoming", response_model=List[LembreteResponse])
def get_upcoming_lembretes(
    days: int = Query(7, ge=1, le=30),
    db: Session = Depends(get_db)
):
    """
    Get upcoming lembretes for the next N days.
    """
    try:
        lembretes = lembrete_service.get_upcoming(db, days=days)
        return lembretes
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/", response_model=LembreteResponse, status_code=201)
def create_lembrete(
    lembrete_in: LembreteCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new lembrete.
    """
    try:
        lembrete = lembrete_service.create(db, obj_in=lembrete_in)
        return lembrete
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{lembrete_id}", response_model=LembreteResponse)
def get_lembrete(
    lembrete_id: str,
    db: Session = Depends(get_db)
):
    """
    Get a specific lembrete by ID.
    """
    try:
        lembrete = lembrete_service.get_by_id_or_404(db, lembrete_id)
        return lembrete
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{lembrete_id}", response_model=LembreteResponse)
def update_lembrete(
    lembrete_id: str,
    lembrete_in: LembreteUpdate,
    db: Session = Depends(get_db)
):
    """
    Update an existing lembrete.
    """
    try:
        lembrete = lembrete_service.update(db, id=lembrete_id, obj_in=lembrete_in)
        return lembrete
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/{lembrete_id}/complete", response_model=LembreteResponse)
def complete_lembrete(
    lembrete_id: str,
    db: Session = Depends(get_db)
):
    """
    Mark a lembrete as complete.
    """
    try:
        lembrete = lembrete_service.mark_complete(db, lembrete_id)
        return lembrete
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{lembrete_id}", response_model=LembreteResponse)
def delete_lembrete(
    lembrete_id: str,
    db: Session = Depends(get_db)
):
    """
    Delete a lembrete.
    """
    try:
        lembrete = lembrete_service.delete(db, id=lembrete_id)
        return lembrete
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
