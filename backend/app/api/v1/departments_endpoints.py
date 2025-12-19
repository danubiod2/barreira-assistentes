"""
API endpoints for Department management.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.api.deps import get_db
from app.services.department_service import department_service
from app.schemas.department import DepartmentCreate, DepartmentUpdate, DepartmentResponse
from app.core.exceptions import NotFoundException, AlreadyExistsException, ValidationException

router = APIRouter()


@router.get("/", response_model=List[DepartmentResponse])
def list_departments(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    is_active: Optional[bool] = None,
    sort_by: Optional[str] = "name",
    sort_desc: bool = False,
    db: Session = Depends(get_db)
):
    """
    List all departments with pagination and filtering.
    """
    try:
        filters = {}
        if is_active is not None:
            filters["is_active"] = is_active
        
        departments = department_service.get_all(
            db,
            skip=skip,
            limit=limit,
            filters=filters,
            sort_by=sort_by,
            sort_desc=sort_desc
        )
        return departments
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/", response_model=DepartmentResponse, status_code=201)
def create_department(
    department_in: DepartmentCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new department.
    """
    try:
        department = department_service.create(db, obj_in=department_in)
        return department
    except AlreadyExistsException as e:
        raise HTTPException(status_code=409, detail=e.message)
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{department_id}", response_model=DepartmentResponse)
def get_department(
    department_id: str,
    db: Session = Depends(get_db)
):
    """
    Get a specific department by ID.
    """
    try:
        department = department_service.get_by_id_or_404(db, department_id)
        return department
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{department_id}", response_model=DepartmentResponse)
def update_department(
    department_id: str,
    department_in: DepartmentUpdate,
    db: Session = Depends(get_db)
):
    """
    Update an existing department.
    """
    try:
        department = department_service.update(db, id=department_id, obj_in=department_in)
        return department
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except AlreadyExistsException as e:
        raise HTTPException(status_code=409, detail=e.message)
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{department_id}", response_model=DepartmentResponse)
def delete_department(
    department_id: str,
    db: Session = Depends(get_db)
):
    """
    Delete a department.
    """
    try:
        department = department_service.delete(db, id=department_id)
        return department
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
