"""Update Gemini model in database"""
from app.database import SessionLocal
from app.models.ai_settings import AISettings

db = SessionLocal()

try:
    settings = db.query(AISettings).first()
    if settings:
        print(f"Current model: {settings.gemini_model}")
        settings.gemini_model = "gemini-1.5-flash"
        db.commit()
        print("✅ Updated to gemini-1.5-flash")
    else:
        print("No settings found in database")
finally:
    db.close()
