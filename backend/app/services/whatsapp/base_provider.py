from abc import ABC, abstractmethod
from typing import Optional, Dict, Any


class WhatsAppProvider(ABC):
    """Base class for WhatsApp providers"""
    
    @abstractmethod
    async def send_message(
        self,
        to: str,
        message: str,
        media_url: Optional[str] = None
    ) -> Dict[str, Any]:
        """Send a text message
        
        Args:
            to: Phone number in format +5511999999999
            message: Message text
            media_url: Optional media URL
            
        Returns:
            Dict with message_id and status
        """
        pass
    
    @abstractmethod
    async def send_template(
        self,
        to: str,
        template_name: str,
        params: list
    ) -> Dict[str, Any]:
        """Send a WhatsApp template message
        
        Args:
            to: Phone number
            template_name: Template name
            params: Template parameters
            
        Returns:
            Dict with message_id and status
        """
        pass
    
    @abstractmethod
    def parse_webhook(self, payload: dict) -> Optional[Dict[str, Any]]:
        """Parse webhook payload from WhatsApp
        
        Args:
            payload: Raw webhook payload
            
        Returns:
            Parsed message data or None
        """
        pass
    
    @abstractmethod
    def verify_webhook(self, params: dict) -> Optional[str]:
        """Verify webhook challenge
        
        Args:
            params: Query parameters
            
        Returns:
            Challenge response or None
        """
        pass
