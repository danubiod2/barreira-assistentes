from typing import List, Dict
import google.generativeai as genai
import os
from app.services.ai.base_provider import AIProvider


class GeminiProvider(AIProvider):
    """Google Gemini provider implementation"""
    
    def __init__(self, api_key: str, model: str = "models/gemini-2.5-flash"):
        # Fallback to GOOGLE_API_KEY environment variable if API key not provided
        if not api_key:
            api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise ValueError("Gemini API key not provided. Set GOOGLE_API_KEY env var or store key in DB.")
        print(f"DEBUG: GeminiProvider init with Key: {api_key[:5]}...{api_key[-3:]}")
        genai.configure(api_key=api_key)
        self.model_name = model
        self.model = genai.GenerativeModel(model)
        self.last_error = None
    
    async def chat_completion(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.7,
        max_tokens: int = 500
    ) -> str:
        """Generate chat completion using Google Gemini API"""
        try:
            # Convert OpenAI-style messages to Gemini format
            prompt = self._convert_messages(messages)
            
            response = self.model.generate_content(
                prompt,
                generation_config=genai.types.GenerationConfig(
                    temperature=temperature,
                    max_output_tokens=max_tokens
                )
            )
            return response.text
        except Exception as e:
            raise Exception(f"Gemini API error: {str(e)}")
    
    def _convert_messages(self, messages: List[Dict]) -> str:
        """Convert OpenAI message format to Gemini prompt format"""
        prompt_parts = []
        for msg in messages:
            role = msg.get('role', 'user')
            content = msg.get('content', '')
            if role == 'system':
                prompt_parts.append(f"Instruções: {content}")
            elif role == 'user':
                prompt_parts.append(f"Usuário: {content}")
            elif role == 'assistant':
                prompt_parts.append(f"Assistente: {content}")
        return "\n\n".join(prompt_parts)
    
    def test_connection(self) -> bool:
        """Test Gemini API connection"""
        try:
            # Try a simple generation to verify API key
            response = self.model.generate_content("Hello")
            # Check if we got a valid response
            if response and response.text:
                return True
            return False
        except Exception as e:
            # Log the actual error for debugging
            error_msg = str(e)
            print(f"Gemini connection test failed: {error_msg}")
            # Store error for retrieval
            self.last_error = error_msg
            return False
    
    def get_models(self) -> List[str]:
        """Get available Gemini models"""
        return [
            "models/gemini-2.5-flash",
            "models/gemini-2.0-flash-exp",
            "models/gemini-1.5-flash-8b"
        ]
