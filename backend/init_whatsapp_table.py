"""Initialize WhatsApp settings table"""
from app.database import Base, engine
from app.models.whatsapp_settings import WhatsAppSettings

# Create table
Base.metadata.create_all(bind=engine)
print("✅ Tabela whatsapp_settings criada com sucesso!")
