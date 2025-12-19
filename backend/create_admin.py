"""Create default admin user"""
from app.database import SessionLocal
from app.models.user import User
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

db = SessionLocal()

try:
    # Check if any user exists
    existing_user = db.query(User).first()
    
    if existing_user:
        print(f"✅ User already exists: {existing_user.email}")
        print(f"   Total users: {db.query(User).count()}")
    else:
        # Create default admin user
        hashed_password = pwd_context.hash("admin123")
        admin_user = User(
            email="admin@barreira.com",
            full_name="Administrador",
            hashed_password=hashed_password,
            is_active=True,
            is_superuser=True
        )
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        
        print("✅ Admin user created successfully!")
        print(f"   Email: admin@barreira.com")
        print(f"   Password: admin123")
        print(f"   Please change this password after first login!")
        
finally:
    db.close()
