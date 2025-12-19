"""Initialize AI settings table"""
from app.database import Base, engine
from app.models.ai_settings import AISettings

# Create table
Base.metadata.create_all(bind=engine)
print("✅ Tabela ai_settings criada com sucesso!")
