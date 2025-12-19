"""Reset admin password"""
from app.database import SessionLocal
from app.models.user import User
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

db = SessionLocal()

try:
    # Find admin user
    admin = db.query(User).filter(User.email == "admin@barreira.com").first()
    
    if admin:
        # Reset password
        admin.hashed_password = pwd_context.hash("admin123")
        db.commit()
        
        print("✅ Password reset successfully!")
        print(f"   Email: {admin.email}")
        print(f"   New Password: admin123")
        print(f"   Name: {admin.full_name}")
    else:
        print("❌ Admin user not found")
        print("Creating new admin user...")
        
        admin = User(
            email="admin@barreira.com",
            full_name="Administrador",
            hashed_password=pwd_context.hash("admin123"),
            is_active=True,
            is_superuser=True
        )
        db.add(admin)
        db.commit()
        print("✅ New admin user created!")
        print(f"   Email: admin@barreira.com")
        print(f"   Password: admin123")
        
finally:
    db.close()
