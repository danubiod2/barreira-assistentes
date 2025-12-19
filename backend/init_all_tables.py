"""Initialize all database tables"""
from app.database import Base, engine
from app.models.user import User
from app.models.client import Client
from app.models.flow import Flow
from app.models.department import Department
from app.models.knowledge_article import KnowledgeArticle
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.conversation_transfer import ConversationTransfer
from app.models.whatsapp_settings import WhatsAppSettings
from app.models.ai_settings import AISettings

# Create all tables
Base.metadata.create_all(bind=engine)

print("✅ Todas as tabelas criadas com sucesso!")
print("\nTabelas criadas:")
print("- users")
print("- clients")
print("- flows")
print("- departments")
print("- knowledge_articles")
print("- conversations")
print("- messages")
print("- conversation_transfers")
print("- whatsapp_settings")
print("- ai_settings")
