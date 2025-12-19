"""Initialize Phase 1 settings tables"""
from app.database import engine, Base
from app.models.security_settings import SecuritySettings
from app.models.notification_settings import NotificationSettings
from app.models.backup_settings import BackupSettings
from app.models.audit_log import AuditLog

print("Creating Phase 1 settings tables...")

# Create all tables
Base.metadata.create_all(bind=engine, tables=[
    SecuritySettings.__table__,
    NotificationSettings.__table__,
    BackupSettings.__table__,
    AuditLog.__table__
])

print("✅ Phase 1 tables created successfully!")
print("   - security_settings")
print("   - notification_settings")
print("   - backup_settings")
print("   - audit_logs")
