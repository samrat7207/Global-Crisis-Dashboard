from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# 1. Define where the database file will live on your machine
DATABASE_URL = "sqlite:///./incidents.db"

# 2. Create the engine that communicates with the SQLite database file
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

# 3. Create a session factory to handle data transactions (saving/reading records)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 4. Create a Base class that our upcoming data models will inherit from
Base = declarative_base()

# 5. Dependency helper function to open and close database connections cleanly
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()