"""
Script to initialize the database with a default admin user.
Run this after setting up the environment.
"""
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine, Base
from app.models import User
from app.core.security import get_password_hash
from app.models.user import UserPerfil, UserStatus

def init_db():
    # Create all tables
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # Check if admin user exists
        admin = db.query(User).filter(User.email == "admin@barreira.com").first()
        if not admin:
            admin = User(
                email="admin@barreira.com",
                name="Administrador",
                phone="(11) 99999-9999",
                hashed_password=get_password_hash("admin123"),
                perfil=UserPerfil.ADMINISTRADOR,
                status=UserStatus.ATIVO
            )
            db.add(admin)
            db.commit()
            print("✅ Admin user created successfully!")
            print("   Email: admin@barreira.com")
            print("   Password: admin123")
            print("   ⚠️  CHANGE THIS PASSWORD IN PRODUCTION!")
        else:
            print("ℹ️  Admin user already exists")
    finally:
        db.close()

if __name__ == "__main__":
    print("Initializing database...")
    init_db()
    print("✅ Database initialized!")
