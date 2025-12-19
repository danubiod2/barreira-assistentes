import requests
from typing import Optional, Dict, Any
from app.services.whatsapp.base_provider import WhatsAppProvider


class MetaWhatsAppProvider(WhatsAppProvider):
    """Meta (Facebook) WhatsApp Business API provider"""
    
    def __init__(self, phone_number_id: str, access_token: str):
        self.phone_number_id = phone_number_id
        self.access_token = access_token
        self.base_url = "https://graph.facebook.com/v18.0"
    
    async def send_message(
        self,
        to: str,
        message: str,
        media_url: Optional[str] = None
    ) -> Dict[str, Any]:
        """Send message via Meta WhatsApp API"""
        url = f"{self.base_url}/{self.phone_number_id}/messages"
        headers = {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json"
        }
        
        # Remove + from phone number if present
        to_clean = to.replace("+", "")
        
        payload = {
            "messaging_product": "whatsapp",
            "to": to_clean,
            "type": "text",
            "text": {"body": message}
        }
        
        response = requests.post(url, json=payload, headers=headers)
        response.raise_for_status()
        
        data = response.json()
        return {
            "message_id": data.get("messages", [{}])[0].get("id"),
            "status": "sent"
        }
    
    async def send_template(
        self,
        to: str,
        template_name: str,
        params: list
    ) -> Dict[str, Any]:
        """Send WhatsApp template"""
        url = f"{self.base_url}/{self.phone_number_id}/messages"
        headers = {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json"
        }
        
        to_clean = to.replace("+", "")
        
        payload = {
            "messaging_product": "whatsapp",
            "to": to_clean,
            "type": "template",
            "template": {
                "name": template_name,
                "language": {"code": "pt_BR"},
                "components": [
                    {
                        "type": "body",
                        "parameters": [{"type": "text", "text": p} for p in params]
                    }
                ]
            }
        }
        
        response = requests.post(url, json=payload, headers=headers)
        response.raise_for_status()
        
        data = response.json()
        return {
            "message_id": data.get("messages", [{}])[0].get("id"),
            "status": "sent"
        }
    
    def parse_webhook(self, payload: dict) -> Optional[Dict[str, Any]]:
        """Parse Meta webhook payload"""
        try:
            entry = payload.get("entry", [])[0]
            changes = entry.get("changes", [])[0]
            value = changes.get("value", {})
            
            messages = value.get("messages", [])
            if not messages:
                return None
            
            message = messages[0]
            
            return {
                "message_id": message.get("id"),
                "from": message.get("from"),
                "name": value.get("contacts", [{}])[0].get("profile", {}).get("name", "Cliente"),
                "text": message.get("text", {}).get("body", ""),
                "type": message.get("type"),
                "timestamp": message.get("timestamp")
            }
        except (IndexError, KeyError):
            return None
    
    def verify_webhook(self, params: dict) -> Optional[str]:
        """Verify Meta webhook challenge"""
        mode = params.get("hub.mode")
        token = params.get("hub.verify_token")
        challenge = params.get("hub.challenge")
        
        # You should set a verify token in your Meta app settings
        if mode == "subscribe" and token == "barreira_webhook_token":
            return challenge
        return None
