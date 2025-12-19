"""
API endpoints for Conversation management.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.api.deps import get_db
from app.services.conversation_service import conversation_service
from app.services.message_service import message_service
from app.schemas.conversation import (
    ConversationCreate,
    ConversationUpdate,
    ConversationResponse,
    ConversationAssign,
    ConversationTransfer,
    ConversationClose
)
from app.schemas.message import MessageCreate, MessageResponse
from app.core.exceptions import NotFoundException, ValidationException

router = APIRouter()


@router.get("/", response_model=List[ConversationResponse])
def list_conversations(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    status: Optional[str] = None,
    assigned_to_id: Optional[str] = None,
    department: Optional[str] = None,
    sort_by: Optional[str] = "last_message_at",
    sort_desc: bool = True,
    db: Session = Depends(get_db)
):
    """
    List all conversations with pagination and filtering.
    """
    try:
        filters = {}
        if status:
            filters["status"] = status
        if assigned_to_id:
            filters["assigned_to_id"] = assigned_to_id
        if department:
            filters["department"] = department
        
        conversations = conversation_service.get_all(
            db,
            skip=skip,
            limit=limit,
            filters=filters,
            sort_by=sort_by,
            sort_desc=sort_desc
        )
        return conversations
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/", response_model=ConversationResponse, status_code=201)
def create_conversation(
    conversation_in: ConversationCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new conversation.
    """
    try:
        conversation = conversation_service.create(db, obj_in=conversation_in)
        return conversation
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{conversation_id}", response_model=ConversationResponse)
def get_conversation(
    conversation_id: str,
    db: Session = Depends(get_db)
):
    """
    Get a specific conversation by ID.
    """
    try:
        conversation = conversation_service.get_by_id_or_404(db, conversation_id)
        return conversation
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{conversation_id}", response_model=ConversationResponse)
def update_conversation(
    conversation_id: str,
    conversation_in: ConversationUpdate,
    db: Session = Depends(get_db)
):
    """
    Update an existing conversation.
    """
    try:
        conversation = conversation_service.update(db, id=conversation_id, obj_in=conversation_in)
        return conversation
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{conversation_id}/messages", response_model=List[MessageResponse])
def get_conversation_messages(
    conversation_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db)
):
    """
    Get all messages for a conversation.
    """
    try:
        messages = message_service.get_conversation_messages(
            db,
            conversation_id=conversation_id,
            skip=skip,
            limit=limit
        )
        return messages
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{conversation_id}/messages", response_model=MessageResponse, status_code=201)
def send_message(
    conversation_id: str,
    message_in: MessageCreate,
    db: Session = Depends(get_db)
):
    """
    Send a message in a conversation.
    """
    try:
        # Ensure conversation_id matches
        message_in.conversation_id = conversation_id
        message = message_service.create(db, obj_in=message_in)
        return message
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{conversation_id}/assign", response_model=ConversationResponse)
def assign_conversation(
    conversation_id: str,
    assign_data: ConversationAssign,
    db: Session = Depends(get_db)
):
    """
    Assign conversation to a user.
    """
    try:
        conversation = conversation_service.assign_to_user(
            db,
            conversation_id=conversation_id,
            user_id=assign_data.user_id,
            reason=assign_data.reason
        )
        return conversation
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{conversation_id}/transfer", response_model=ConversationResponse)
def transfer_conversation(
    conversation_id: str,
    transfer_data: ConversationTransfer,
    db: Session = Depends(get_db)
):
    """
    Transfer conversation to another user or department.
    """
    try:
        conversation = conversation_service.transfer_conversation(
            db,
            conversation_id=conversation_id,
            to_user_id=transfer_data.to_user_id,
            to_department=transfer_data.to_department,
            reason=transfer_data.reason
        )
        return conversation
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{conversation_id}/close", response_model=ConversationResponse)
def close_conversation(
    conversation_id: str,
    close_data: ConversationClose,
    db: Session = Depends(get_db)
):
    """
    Close a conversation.
    """
    try:
        conversation = conversation_service.close_conversation(
            db,
            conversation_id=conversation_id,
            reason=close_data.reason,
            notes=close_data.notes
        )
        return conversation
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/{conversation_id}/read", response_model=ConversationResponse)
def mark_conversation_read(
    conversation_id: str,
    db: Session = Depends(get_db)
):
    """
    Mark conversation as read (reset unread count).
    """
    try:
        conversation = conversation_service.mark_as_read(db, conversation_id)
        return conversation
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
