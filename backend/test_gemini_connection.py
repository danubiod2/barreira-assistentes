"""Test Gemini connection directly"""
import sys
sys.path.insert(0, '.')

from app.services.ai.provider_factory import ProviderFactory, ProviderType

# Test with the API key
api_key = "AIzaSyAKriYauzwbAWvVCKmsv4iR9BM0L_U85u4"
model = "models/gemini-2.5-flash"

print(f"Testing Gemini connection...")
print(f"Model: {model}")

try:
    provider = ProviderFactory.create_provider(
        ProviderType.GEMINI,
        {"api_key": api_key, "model": model}
    )
    
    print("Provider created successfully")
    
    is_connected = provider.test_connection()
    
    if is_connected:
        print("✅ Connection successful!")
        models = provider.get_models()
        print(f"Available models: {models}")
    else:
        error = getattr(provider, 'last_error', 'Unknown error')
        print(f"❌ Connection failed: {error}")
        
except Exception as e:
    import traceback
    print(f"❌ Error: {e}")
    traceback.print_exc()
