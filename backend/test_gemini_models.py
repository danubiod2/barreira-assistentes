"""Test Gemini API and list available models"""
import google.generativeai as genai
import os

# Configure with your API key
api_key = "AIzaSyAKriYauzwbAWvVCKmsv4iR9BM0L_U85u4"
genai.configure(api_key=api_key)

print("🔍 Listing available Gemini models...\n")

try:
    # List all available models
    for model in genai.list_models():
        if 'generateContent' in model.supported_generation_methods:
            print(f"✅ {model.name}")
            print(f"   Display Name: {model.display_name}")
            print(f"   Description: {model.description}")
            print()
except Exception as e:
    print(f"❌ Error listing models: {e}")

print("\n🧪 Testing connection with different model names...\n")

# Try different model names
test_models = [
    "gemini-pro",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "models/gemini-pro",
    "models/gemini-1.5-flash",
    "models/gemini-1.5-pro"
]

for model_name in test_models:
    try:
        model = genai.GenerativeModel(model_name)
        response = model.generate_content("Hello")
        print(f"✅ {model_name}: SUCCESS")
        print(f"   Response: {response.text[:50]}...")
    except Exception as e:
        print(f"❌ {model_name}: {str(e)[:100]}")
    print()
