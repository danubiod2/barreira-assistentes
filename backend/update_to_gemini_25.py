"""Update database to Gemini 2.5"""
from app.database import SessionLocal
from app.models.ai_settings import AISettings

db = SessionLocal()

try:
    settings = db.query(AISettings).first()
    if settings:
        print(f"Current model: {settings.gemini_model}")
        settings.gemini_model = "models/gemini-2.5-flash"
        db.commit()
        print("✅ Updated to models/gemini-2.5-flash")
    else:
        print("No settings found")
finally:
    db.close()
