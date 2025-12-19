"""
API endpoints for User management.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.api.deps import get_db
from app.services.user_service import user_service
from app.schemas.user_schema import (
    UserCreate,
    UserUpdate,
    UserResponse,
    UserPasswordChange,
    UserPasswordReset
)
from app.core.exceptions import (
    NotFoundException,
    AlreadyExistsException,
    ValidationException,
    UnauthorizedException
)

router = APIRouter()


@router.get("/", response_model=List[UserResponse])
def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    role: Optional[str] = None,
    is_active: Optional[bool] = None,
    sort_by: Optional[str] = "created_at",
    sort_desc: bool = True,
    db: Session = Depends(get_db)
):
    """
    List all users with pagination and filtering.
    """
    try:
        filters = {}
        if role:
            filters["role"] = role
        if is_active is not None:
            filters["is_active"] = is_active
        
        users = user_service.get_all(
            db,
            skip=skip,
            limit=limit,
            filters=filters,
            sort_by=sort_by,
            sort_desc=sort_desc
        )
        return users
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/", response_model=UserResponse, status_code=201)
def create_user(
    user_in: UserCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new user.
    """
    try:
        user = user_service.create(db, obj_in=user_in)
        return user
    except AlreadyExistsException as e:
        raise HTTPException(status_code=409, detail=e.message)
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{user_id}", response_model=UserResponse)
def get_user(
    user_id: str,
    db: Session = Depends(get_db)
):
    """
    Get a specific user by ID.
    """
    try:
        user = user_service.get_by_id_or_404(db, user_id)
        return user
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: str,
    user_in: UserUpdate,
    db: Session = Depends(get_db)
):
    """
    Update an existing user.
    """
    try:
        user = user_service.update(db, id=user_id, obj_in=user_in)
        return user
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except AlreadyExistsException as e:
        raise HTTPException(status_code=409, detail=e.message)
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{user_id}", response_model=UserResponse)
def delete_user(
    user_id: str,
    db: Session = Depends(get_db)
):
    """
    Delete a user.
    """
    try:
        user = user_service.delete(db, id=user_id)
        return user
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/{user_id}/password", response_model=UserResponse)
def change_password(
    user_id: str,
    password_data: UserPasswordChange,
    db: Session = Depends(get_db)
):
    """
    Change user password.
    """
    try:
        user = user_service.change_password(
            db,
            user_id=user_id,
            current_password=password_data.current_password,
            new_password=password_data.new_password
        )
        return user
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/{user_id}/reset-password", response_model=UserResponse)
def reset_password(
    user_id: str,
    password_data: UserPasswordReset,
    db: Session = Depends(get_db)
):
    """
    Reset user password (admin action).
    """
    try:
        user = user_service.reset_password(
            db,
            user_id=user_id,
            new_password=password_data.new_password
        )
        return user
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/{user_id}/status", response_model=UserResponse)
def toggle_user_status(
    user_id: str,
    is_active: bool,
    db: Session = Depends(get_db)
):
    """
    Activate or deactivate a user.
    """
    try:
        user = user_service.update(db, id=user_id, obj_in={"is_active": is_active})
        return user
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
