"""
WebSocket manager for real-time communication.
"""
from fastapi import WebSocket, WebSocketDisconnect
from typing import Dict, List, Set
import json
import logging
from datetime import datetime

logger = logging.getLogger(__name__)


class ConnectionManager:
    """Manages WebSocket connections."""
    
    def __init__(self):
        # Active connections by conversation_id
        self.active_connections: Dict[str, Set[WebSocket]] = {}
        # User connections by user_id
        self.user_connections: Dict[str, Set[WebSocket]] = {}
        # All connections
        self.all_connections: Set[WebSocket] = set()
    
    async def connect(self, websocket: WebSocket, conversation_id: str = None, user_id: str = None):
        """Accept a new WebSocket connection."""
        await websocket.accept()
        self.all_connections.add(websocket)
        
        if conversation_id:
            if conversation_id not in self.active_connections:
                self.active_connections[conversation_id] = set()
            self.active_connections[conversation_id].add(websocket)
        
        if user_id:
            if user_id not in self.user_connections:
                self.user_connections[user_id] = set()
            self.user_connections[user_id].add(websocket)
        
        logger.info(f"WebSocket connected - Conversation: {conversation_id}, User: {user_id}")
    
    def disconnect(self, websocket: WebSocket, conversation_id: str = None, user_id: str = None):
        """Remove a WebSocket connection."""
        self.all_connections.discard(websocket)
        
        if conversation_id and conversation_id in self.active_connections:
            self.active_connections[conversation_id].discard(websocket)
            if not self.active_connections[conversation_id]:
                del self.active_connections[conversation_id]
        
        if user_id and user_id in self.user_connections:
            self.user_connections[user_id].discard(websocket)
            if not self.user_connections[user_id]:
                del self.user_connections[user_id]
        
        logger.info(f"WebSocket disconnected - Conversation: {conversation_id}, User: {user_id}")
    
    async def send_personal_message(self, message: dict, websocket: WebSocket):
        """Send a message to a specific WebSocket."""
        try:
            await websocket.send_json(message)
        except Exception as e:
            logger.error(f"Error sending personal message: {str(e)}")
    
    async def broadcast_to_conversation(self, conversation_id: str, message: dict):
        """Broadcast a message to all connections in a conversation."""
        if conversation_id in self.active_connections:
            disconnected = set()
            for connection in self.active_connections[conversation_id]:
                try:
                    await connection.send_json(message)
                except Exception as e:
                    logger.error(f"Error broadcasting to conversation: {str(e)}")
                    disconnected.add(connection)
            
            # Remove disconnected connections
            for connection in disconnected:
                self.active_connections[conversation_id].discard(connection)
    
    async def broadcast_to_user(self, user_id: str, message: dict):
        """Broadcast a message to all connections of a user."""
        if user_id in self.user_connections:
            disconnected = set()
            for connection in self.user_connections[user_id]:
                try:
                    await connection.send_json(message)
                except Exception as e:
                    logger.error(f"Error broadcasting to user: {str(e)}")
                    disconnected.add(connection)
            
            # Remove disconnected connections
            for connection in disconnected:
                self.user_connections[user_id].discard(connection)
    
    async def broadcast_to_all(self, message: dict):
        """Broadcast a message to all connected clients."""
        disconnected = set()
        for connection in self.all_connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error(f"Error broadcasting to all: {str(e)}")
                disconnected.add(connection)
        
        # Remove disconnected connections
        for connection in disconnected:
            self.all_connections.discard(connection)
    
    def get_connection_count(self) -> dict:
        """Get connection statistics."""
        return {
            "total_connections": len(self.all_connections),
            "conversations": len(self.active_connections),
            "users": len(self.user_connections)
        }


# Global connection manager instance
manager = ConnectionManager()
