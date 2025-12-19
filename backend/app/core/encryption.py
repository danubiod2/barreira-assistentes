"""Simple encryption/decryption for sensitive data"""
from cryptography.fernet import Fernet
import os
import base64


def get_encryption_key() -> bytes:
    """Get or generate encryption key"""
    key = os.getenv("ENCRYPTION_KEY")
    
    if not key:
        # Generate a new key if not exists
        key = Fernet.generate_key().decode()
        print(f"⚠️  ENCRYPTION_KEY not found in .env")
        print(f"Add this to your .env file:")
        print(f"ENCRYPTION_KEY={key}")
        return key.encode()
    
    return key.encode()


def encrypt_value(value: str) -> str:
    """Encrypt a string value"""
    if not value:
        return ""
    
    f = Fernet(get_encryption_key())
    encrypted = f.encrypt(value.encode())
    return encrypted.decode()


def decrypt_value(encrypted_value: str) -> str:
    """Decrypt an encrypted string"""
    if not encrypted_value:
        return ""
    
    try:
        f = Fernet(get_encryption_key())
        decrypted = f.decrypt(encrypted_value.encode())
        return decrypted.decode()
    except Exception as e:
        print(f"Decryption error: {e}")
        return ""
