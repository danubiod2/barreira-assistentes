import requests
from typing import Optional, Dict, Any
from app.services.whatsapp.base_provider import WhatsAppProvider


class WAHAProvider(WhatsAppProvider):
    """WAHA (WhatsApp HTTP API) provider - self-hosted solution"""
    
    def __init__(self, base_url: str, api_key: Optional[str] = None, session: str = "default"):
        self.base_url = base_url.rstrip('/')
        self.api_key = api_key
        self.session = session
        self.headers = {}
        if api_key:
            self.headers["X-Api-Key"] = api_key
    
    async def send_message(
        self,
        to: str,
        message: str,
        media_url: Optional[str] = None
    ) -> Dict[str, Any]:
        """Send message via WAHA"""
        url = f"{self.base_url}/api/sendText"
        
        # WAHA expects phone without + and with @c.us suffix
        to_clean = to.replace("+", "").replace(" ", "")
        if not to_clean.endswith("@c.us"):
            to_clean = f"{to_clean}@c.us"
        
        payload = {
            "session": self.session,
            "chatId": to_clean,
            "text": message
        }
        
        response = requests.post(url, json=payload, headers=self.headers)
        response.raise_for_status()
        
        data = response.json()
        return {
            "message_id": data.get("id"),
            "status": "sent"
        }
    
    async def send_template(
        self,
        to: str,
        template_name: str,
        params: list
    ) -> Dict[str, Any]:
        """WAHA doesn't support templates, send as regular message"""
        # Format template with params
        message = template_name.format(*params) if params else template_name
        return await self.send_message(to, message)
    
    def parse_webhook(self, payload: dict) -> Optional[Dict[str, Any]]:
        """Parse WAHA webhook payload"""
        try:
            # WAHA webhook format
            event = payload.get("event")
            if event != "message":
                return None
            
            data = payload.get("payload", {})
            
            # Extract phone number from chatId (remove @c.us)
            chat_id = data.get("from", "")
            phone = chat_id.replace("@c.us", "")
            
            return {
                "message_id": data.get("id"),
                "from": phone,
                "name": data.get("_data", {}).get("notifyName", "Cliente"),
                "text": data.get("body", ""),
                "type": data.get("type", "text"),
                "timestamp": data.get("timestamp")
            }
        except Exception:
            return None
    
    def verify_webhook(self, params: dict) -> Optional[str]:
        """WAHA doesn't use webhook verification"""
        return None
