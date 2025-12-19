"""
WebSocket API endpoints for real-time communication.
"""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from app.core.websocket import manager
import logging

logger = logging.getLogger(__name__)
router = APIRouter()


@router.websocket("/ws/{conversation_id}")
async def websocket_conversation(
    websocket: WebSocket,
    conversation_id: str,
    user_id: str = Query(None)
):
    """
    WebSocket endpoint for real-time conversation updates.
    
    Clients can connect to receive real-time messages for a specific conversation.
    """
    await manager.connect(websocket, conversation_id=conversation_id, user_id=user_id)
    
    try:
        while True:
            # Receive message from client
            data = await websocket.receive_json()
            
            # Echo back or process the message
            message_type = data.get("type", "message")
            
            if message_type == "ping":
                await manager.send_personal_message({"type": "pong"}, websocket)
            
            elif message_type == "message":
                # Broadcast to all connections in this conversation
                await manager.broadcast_to_conversation(
                    conversation_id,
                    {
                        "type": "new_message",
                        "conversation_id": conversation_id,
                        "data": data.get("data")
                    }
                )
            
            elif message_type == "typing":
                # Broadcast typing indicator
                await manager.broadcast_to_conversation(
                    conversation_id,
                    {
                        "type": "typing",
                        "conversation_id": conversation_id,
                        "user_id": user_id
                    }
                )
    
    except WebSocketDisconnect:
        manager.disconnect(websocket, conversation_id=conversation_id, user_id=user_id)
        logger.info(f"Client disconnected from conversation {conversation_id}")
    
    except Exception as e:
        logger.error(f"WebSocket error: {str(e)}")
        manager.disconnect(websocket, conversation_id=conversation_id, user_id=user_id)


@router.websocket("/ws/user/{user_id}")
async def websocket_user(websocket: WebSocket, user_id: str):
    """
    WebSocket endpoint for user-specific notifications.
    
    Clients can connect to receive real-time notifications for a specific user.
    """
    await manager.connect(websocket, user_id=user_id)
    
    try:
        while True:
            data = await websocket.receive_json()
            
            message_type = data.get("type", "notification")
            
            if message_type == "ping":
                await manager.send_personal_message({"type": "pong"}, websocket)
    
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id=user_id)
        logger.info(f"User {user_id} disconnected")
    
    except Exception as e:
        logger.error(f"WebSocket error: {str(e)}")
        manager.disconnect(websocket, user_id=user_id)


@router.get("/ws/stats")
async def get_websocket_stats():
    """Get WebSocket connection statistics."""
    return manager.get_connection_count()
