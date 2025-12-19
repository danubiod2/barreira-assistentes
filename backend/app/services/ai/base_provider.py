from abc import ABC, abstractmethod
from typing import List, Dict, Optional


class AIProvider(ABC):
    """Base class for all AI providers"""
    
    @abstractmethod
    async def chat_completion(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.7,
        max_tokens: int = 500
    ) -> str:
        """Generate chat completion
        
        Args:
            messages: List of message dicts with 'role' and 'content'
            temperature: Sampling temperature (0-1)
            max_tokens: Maximum tokens to generate
            
        Returns:
            Generated response text
        """
        pass
    
    @abstractmethod
    def test_connection(self) -> bool:
        """Test if provider is accessible and configured correctly
        
        Returns:
            True if connection successful, False otherwise
        """
        pass
    
    @abstractmethod
    def get_models(self) -> List[str]:
        """Get list of available models for this provider
        
        Returns:
            List of model names
        """
        pass
