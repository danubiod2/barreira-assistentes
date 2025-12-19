"""Initialize Phase 2 settings tables"""
from app.database import engine, Base
from app.models.api_settings import APISettings
from app.models.metrics_settings import MetricsSettings
from app.models.learning_settings import LearningSettings

print("Creating Phase 2 settings tables...")

Base.metadata.create_all(bind=engine, tables=[
    APISettings.__table__,
    MetricsSettings.__table__,
    LearningSettings.__table__
])

print("✅ Phase 2 tables created successfully!")
print("   - api_settings")
print("   - metrics_settings")
print("   - learning_settings")
