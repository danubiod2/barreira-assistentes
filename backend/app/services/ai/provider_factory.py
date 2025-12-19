from enum import Enum
from typing import Dict
from app.services.ai.base_provider import AIProvider
from app.services.ai.openai_provider import OpenAIProvider
from app.services.ai.gemini_provider import GeminiProvider
from app.services.ai.ollama_provider import OllamaProvider


class ProviderType(str, Enum):
    """Supported AI provider types"""
    OPENAI = "openai"
    GEMINI = "gemini"
    OLLAMA = "ollama"


class ProviderFactory:
    """Factory for creating AI provider instances"""
    
    @staticmethod
    def create_provider(
        provider_type: ProviderType,
        config: Dict
    ) -> AIProvider:
        """Create an AI provider instance based on type and configuration
        
        Args:
            provider_type: Type of provider to create
            config: Configuration dict with provider-specific settings
            
        Returns:
            Configured AI provider instance
            
        Raises:
            ValueError: If provider type is unknown
        """
        if provider_type == ProviderType.OPENAI:
            return OpenAIProvider(
                api_key=config.get("api_key", ""),
                model=config.get("model", "gpt-3.5-turbo")
            )
        elif provider_type == ProviderType.GEMINI:
            return GeminiProvider(
                api_key=config.get("api_key", ""),
                model=config.get("model", "gemini-pro")
            )
        elif provider_type == ProviderType.OLLAMA:
            return OllamaProvider(
                base_url=config.get("base_url", "http://localhost:11434"),
                model=config.get("model", "llama2")
            )
        else:
            raise ValueError(f"Unknown provider type: {provider_type}")
    
    @staticmethod
    def get_provider_info() -> Dict:
        """Get information about all available providers"""
        return {
            "providers": [
                {
                    "id": "openai",
                    "name": "OpenAI GPT",
                    "models": ["gpt-3.5-turbo", "gpt-4", "gpt-4-turbo"],
                    "requires_api_key": True,
                    "cost": "Pago (~$0.002/1K tokens para GPT-3.5)",
                    "setup_url": "https://platform.openai.com/api-keys"
                },
                {
                    "id": "gemini",
                    "name": "Google Gemini",
                    "models": ["gemini-pro", "gemini-pro-vision"],
                    "requires_api_key": True,
                    "cost": "Gratuito (até 60 req/min)",
                    "setup_url": "https://makersuite.google.com/app/apikey"
                },
                {
                    "id": "ollama",
                    "name": "Ollama (Local)",
                    "models": ["llama2", "mistral", "codellama"],
                    "requires_api_key": False,
                    "cost": "Gratuito (requer instalação local)",
                    "setup_url": "https://ollama.ai"
                }
            ]
        }
