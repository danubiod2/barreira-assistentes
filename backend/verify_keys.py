import os
import sys

# Add current dir to path
sys.path.append(os.getcwd())

from app.database import SessionLocal
from app.services.ai_service import ai_service
from app.core.encryption import decrypt_value

db = SessionLocal()

print("--- Checking AI Settings ---")
try:
    settings = ai_service.get_settings(db)
    print(f"Active Provider: {settings.active_provider}")
    
    print("\n--- Gemini Config ---")
    encrypted_key = settings.gemini_api_key
    print(f"Encrypted Key in DB: {encrypted_key[:10] if encrypted_key else 'None'}...")
    
    if encrypted_key:
        try:
            decrypted = decrypt_value(encrypted_key)
            print(f"Decrypted Key: {decrypted[:5]}...{decrypted[-3:] if decrypted else 'Empty'}")
        except Exception as e:
            print(f"Decryption Failed: {e}")
    else:
        print("No Encrypted Key found for Gemini.")

    print("\n--- Provider Config Output ---")
    config = ai_service.get_provider_config(db)
    print(f"Gemini Key in Config: {config.get('api_key')[:5]}..." if config.get('api_key') else "Gemini Key in Config: None/Empty")

except Exception as e:
    print(f"Error: {e}")

db.close()
