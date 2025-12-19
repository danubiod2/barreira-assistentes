"""Force update Gemini model to 2.5"""
import sys
sys.path.insert(0, '.')

from app.database import SessionLocal
from app.models.ai_settings import AISettings

db = SessionLocal()

# Get or create settings
settings = db.query(AISettings).first()

if not settings:
    print("No settings found, creating new...")
    settings = AISettings()
    db.add(settings)

print(f"Current model: {settings.gemini_model}")

# Force update
settings.gemini_model = "models/gemini-2.5-flash"

db.commit()
db.refresh(settings)

print(f"✅ Updated to: {settings.gemini_model}")

db.close()
