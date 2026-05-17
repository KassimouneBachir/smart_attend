import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://smartattend:changeme@localhost:5432/smartattend_db"
)
