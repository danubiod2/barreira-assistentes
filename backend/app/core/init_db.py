"""
Database initialization and helper functions.
"""
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from app.core.config import settings
from app.database import Base
import logging

logger = logging.getLogger(__name__)


def init_db():
    """Initialize database with tables."""
    try:
        engine = create_engine(settings.DATABASE_URL)
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables created successfully")
        return True
    except Exception as e:
        logger.error(f"Error creating database tables: {str(e)}")
        return False


def check_db_connection():
    """Check if database connection is working."""
    try:
        engine = create_engine(settings.DATABASE_URL)
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("Database connection successful")
        return True
    except Exception as e:
        logger.error(f"Database connection failed: {str(e)}")
        return False


def get_table_count():
    """Get count of tables in database."""
    try:
        engine = create_engine(settings.DATABASE_URL)
        with engine.connect() as conn:
            result = conn.execute(text(
                "SELECT COUNT(*) FROM sqlite_master WHERE type='table'"
            ))
            count = result.scalar()
        return count
    except Exception as e:
        logger.error(f"Error getting table count: {str(e)}")
        return 0


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    
    print("Checking database connection...")
    if check_db_connection():
        print("✓ Database connection OK")
    else:
        print("✗ Database connection failed")
        exit(1)
    
    print(f"\nCurrent tables: {get_table_count()}")
    
    print("\nInitializing database...")
    if init_db():
        print("✓ Database initialized successfully")
        print(f"Total tables: {get_table_count()}")
    else:
        print("✗ Database initialization failed")
        exit(1)
