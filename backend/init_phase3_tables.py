"""Initialize Phase 3 settings tables"""
from app.database import engine, Base
from app.models.training_data import TrainingData
from app.models.system_version import SystemVersion

print("Creating Phase 3 settings tables...")

Base.metadata.create_all(bind=engine, tables=[
    TrainingData.__table__,
    SystemVersion.__table__
])

print("✅ Phase 3 tables created successfully!")
print("   - training_data")
print("   - system_version")
