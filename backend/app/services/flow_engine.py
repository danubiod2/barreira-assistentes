from sqlalchemy.orm import Session
from typing import Dict, Any, Optional, List
from datetime import datetime
import re

from app.models.conversation import Conversation, ConversationStatus
from app.models.message import Message, MessageSenderType, MessageStatus
from app.models.flow_execution import FlowExecution, FlowExecutionStatus
from app.services.ai import ProviderFactory, ProviderType
from app.services.whatsapp import MetaWhatsAppProvider, TwilioWhatsAppProvider, WAHAProvider
import os


class FlowEngine:
    """Engine to execute bot flows"""
    
    def __init__(self, db: Session):
        self.db = db
        self.ai_provider = None
    
    def _get_whatsapp_provider(self):
        """Get configured WhatsApp provider"""
        provider_type = os.getenv("WHATSAPP_PROVIDER", "meta")
        
        if provider_type == "meta":
            return MetaWhatsAppProvider(
                phone_number_id=os.getenv("META_PHONE_NUMBER_ID", ""),
                access_token=os.getenv("META_ACCESS_TOKEN", "")
            )
        elif provider_type == "twilio":
            return TwilioWhatsAppProvider(
                account_sid=os.getenv("TWILIO_ACCOUNT_SID", ""),
                auth_token=os.getenv("TWILIO_AUTH_TOKEN", ""),
                from_number=os.getenv("TWILIO_FROM_NUMBER", "")
            )
        elif provider_type == "waha":
            return WAHAProvider(
                base_url=os.getenv("WAHA_BASE_URL", "http://localhost:3000"),
                api_key=os.getenv("WAHA_API_KEY"),
                session=os.getenv("WAHA_SESSION", "default")
            )
    
    def _get_ai_provider(self, provider_type: str = "openai", model: str = "gpt-3.5-turbo"):
        """Get AI provider for flow nodes"""
        config = {}
        
        if provider_type == "openai":
            config = {
                "api_key": os.getenv("OPENAI_API_KEY", ""),
                "model": model
            }
        elif provider_type == "gemini":
            config = {
                "api_key": os.getenv("GEMINI_API_KEY", ""),
                "model": model
            }
        
        return ProviderFactory.create_provider(
            ProviderType(provider_type),
            config
        )
    
    async def execute_flow(
        self,
        conversation: Conversation,
        user_message: str,
        flow_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Execute a flow for a conversation
        
        Args:
            conversation: The conversation object
            user_message: Message from user
            flow_data: Flow structure from Fluxos.tsx
            
        Returns:
            Dict with action and response
        """
        # Get or create execution
        execution = self.db.query(FlowExecution).filter(
            FlowExecution.conversation_id == conversation.id,
            FlowExecution.status == FlowExecutionStatus.RUNNING
        ).first()
        
        if not execution:
            # Start new execution
            execution = FlowExecution(
                conversation_id=conversation.id,
                flow_id=flow_data.get("id", "unknown"),
                current_node_id=flow_data.get("start_node", "start"),
                state={},
                status=FlowExecutionStatus.RUNNING
            )
            self.db.add(execution)
            self.db.flush()
        
        # Get current node
        nodes = flow_data.get("nodes", [])
        current_node = next(
            (n for n in nodes if n.get("id") == execution.current_node_id),
            None
        )
        
        if not current_node:
            # Flow ended
            execution.status = FlowExecutionStatus.COMPLETED
            execution.completed_at = datetime.utcnow()
            self.db.commit()
            return {"action": "completed"}
        
        # Execute node
        result = await self._execute_node(
            current_node,
            user_message,
            execution.state,
            flow_data
        )
        
        # Update execution
        execution.state = result.get("state", execution.state)
        execution.current_node_id = result.get("next_node_id")
        
        # Check if should transfer to human
        if result.get("transfer_to_human"):
            conversation.status = ConversationStatus.WAITING
            conversation.assigned_to_id = None
            execution.status = FlowExecutionStatus.TRANSFERRED
            execution.completed_at = datetime.utcnow()
            self.db.commit()
            return {"action": "transfer", "department": result.get("department")}
        
        # Check if flow ended
        if result.get("end_flow"):
            execution.status = FlowExecutionStatus.COMPLETED
            execution.completed_at = datetime.utcnow()
            conversation.status = ConversationStatus.CLOSED
            self.db.commit()
            return {"action": "completed"}
        
        # Send response if any
        if result.get("response"):
            await self._send_whatsapp_message(
                conversation.client_phone,
                result["response"]
            )
            
            # Save bot message
            bot_message = Message(
                conversation_id=conversation.id,
                sender_type=MessageSenderType.BOT,
                content=result["response"],
                status=MessageStatus.SENT
            )
            self.db.add(bot_message)
        
        self.db.commit()
        return {"action": "continue", "response": result.get("response")}
    
    async def _execute_node(
        self,
        node: Dict[str, Any],
        user_input: str,
        state: Dict[str, Any],
        flow_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Execute a specific node type"""
        node_type = node.get("type")
        node_data = node.get("data", {})
        
        if node_type == "StartFlow":
            # Just move to next node
            return {
                "next_node_id": self._get_next_node(node, flow_data),
                "state": state
            }
        
        elif node_type == "Chat":
            # Send message and wait for response
            message = node_data.get("message", "")
            # Replace variables in message
            message = self._replace_variables(message, state)
            
            return {
                "response": message,
                "next_node_id": self._get_next_node(node, flow_data),
                "state": state
            }
        
        elif node_type == "AIResponse":
            # Generate AI response
            prompt = node_data.get("prompt", "")
            ai_provider_type = node_data.get("provider", "openai")
            model = node_data.get("model", "gpt-3.5-turbo")
            
            ai_provider = self._get_ai_provider(ai_provider_type, model)
            
            messages = [
                {"role": "system", "content": prompt},
                {"role": "user", "content": user_input}
            ]
            
            ai_response = await ai_provider.chat_completion(messages)
            
            return {
                "response": ai_response,
                "next_node_id": self._get_next_node(node, flow_data),
                "state": {**state, "last_ai_response": ai_response}
            }
        
        elif node_type == "Conditional":
            # Evaluate condition
            condition = node_data.get("condition", "")
            condition_met = self._evaluate_condition(condition, user_input, state)
            
            # Get next node based on condition
            next_node_id = node_data.get("next_true") if condition_met else node_data.get("next_false")
            
            return {
                "next_node_id": next_node_id,
                "state": state
            }
        
        elif node_type == "CollectInput":
            # Collect user input into variable
            field_name = node_data.get("field_name", "input")
            
            return {
                "next_node_id": self._get_next_node(node, flow_data),
                "state": {**state, field_name: user_input}
            }
        
        elif node_type == "TransferAgent":
            # Transfer to human agent
            department = node_data.get("department")
            
            return {
                "transfer_to_human": True,
                "department": department,
                "state": state
            }
        
        elif node_type == "EndFlow":
            # End the flow
            return {
                "end_flow": True,
                "state": state
            }
        
        else:
            # Unknown node type, skip
            return {
                "next_node_id": self._get_next_node(node, flow_data),
                "state": state
            }
    
    def _get_next_node(self, current_node: Dict, flow_data: Dict) -> Optional[str]:
        """Get next node ID from connections"""
        connections = flow_data.get("connections", [])
        current_id = current_node.get("id")
        
        # Find connection from current node
        connection = next(
            (c for c in connections if c.get("source") == current_id),
            None
        )
        
        return connection.get("target") if connection else None
    
    def _evaluate_condition(
        self,
        condition: str,
        user_input: str,
        state: Dict[str, Any]
    ) -> bool:
        """Evaluate a condition"""
        # Simple condition evaluation
        # Format: "contains:palavra" or "equals:texto" or "regex:pattern"
        
        if condition.startswith("contains:"):
            keyword = condition.replace("contains:", "").strip().lower()
            return keyword in user_input.lower()
        
        elif condition.startswith("equals:"):
            text = condition.replace("equals:", "").strip().lower()
            return user_input.lower() == text
        
        elif condition.startswith("regex:"):
            pattern = condition.replace("regex:", "").strip()
            return bool(re.search(pattern, user_input, re.IGNORECASE))
        
        else:
            # Default: check if condition text is in input
            return condition.lower() in user_input.lower()
    
    def _replace_variables(self, text: str, state: Dict[str, Any]) -> str:
        """Replace variables in text with state values"""
        # Format: {{variable_name}}
        for key, value in state.items():
            text = text.replace(f"{{{{{key}}}}}", str(value))
        return text
    
    async def _send_whatsapp_message(self, to: str, message: str):
        """Send WhatsApp message"""
        provider = self._get_whatsapp_provider()
        await provider.send_message(to, message)


def find_matching_flow(db: Session, user_message: str) -> Optional[Dict[str, Any]]:
    """Find a flow that matches the user message
    
    This would query flows from database and check trigger keywords
    For now, returns None (flows will be triggered manually)
    """
    # TODO: Implement flow matching based on keywords
    # Example:
    # flows = db.query(Flow).filter(Flow.is_active == True).all()
    # for flow in flows:
    #     if flow.trigger_type == "keyword":
    #         for keyword in flow.trigger_keywords:
    #             if keyword.lower() in user_message.lower():
    #                 return flow.nodes_data
    
    return None
