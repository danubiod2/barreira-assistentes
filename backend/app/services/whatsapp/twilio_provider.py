from twilio.rest import Client
from typing import Optional, Dict, Any
from app.services.whatsapp.base_provider import WhatsAppProvider


class TwilioWhatsAppProvider(WhatsAppProvider):
    """Twilio WhatsApp API provider"""
    
    def __init__(self, account_sid: str, auth_token: str, from_number: str):
        self.client = Client(account_sid, auth_token)
        self.from_number = f"whatsapp:{from_number}"
    
    async def send_message(
        self,
        to: str,
        message: str,
        media_url: Optional[str] = None
    ) -> Dict[str, Any]:
        """Send message via Twilio"""
        to_formatted = f"whatsapp:{to}"
        
        msg_params = {
            "from_": self.from_number,
            "to": to_formatted,
            "body": message
        }
        
        if media_url:
            msg_params["media_url"] = [media_url]
        
        msg = self.client.messages.create(**msg_params)
        
        return {
            "message_id": msg.sid,
            "status": msg.status
        }
    
    async def send_template(
        self,
        to: str,
        template_name: str,
        params: list
    ) -> Dict[str, Any]:
        """Twilio uses Content SID for templates"""
        to_formatted = f"whatsapp:{to}"
        
        msg = self.client.messages.create(
            from_=self.from_number,
            to=to_formatted,
            content_sid=template_name,  # Template SID
            content_variables={"1": params[0]} if params else {}
        )
        
        return {
            "message_id": msg.sid,
            "status": msg.status
        }
    
    def parse_webhook(self, payload: dict) -> Optional[Dict[str, Any]]:
        """Parse Twilio webhook (form data)"""
        try:
            return {
                "message_id": payload.get("MessageSid"),
                "from": payload.get("From", "").replace("whatsapp:", ""),
                "name": payload.get("ProfileName", "Cliente"),
                "text": payload.get("Body", ""),
                "type": "text",
                "media_url": payload.get("MediaUrl0"),
                "timestamp": None
            }
        except Exception:
            return None
    
    def verify_webhook(self, params: dict) -> Optional[str]:
        """Twilio doesn't use webhook verification like Meta"""
        return None
