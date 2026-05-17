import json
import psycopg2
from psycopg2.extras import RealDictCursor
from app.config import DATABASE_URL
import logging

logger = logging.getLogger(__name__)


def get_db_connection():
    """Get a connection to the PostgreSQL database."""
    try:
        conn = psycopg2.connect(DATABASE_URL)
        return conn
    except Exception as e:
        logger.error(f"Database connection failed: {e}")
        raise


def save_or_update_student(
    student_id: str,
    filiere_id: int,
    embedding: list[float]
) -> dict:
    """
    Save or update a student's embedding in the database.
    """
    try:
        conn = get_db_connection()
        cursor = conn.cursor(cursor_factory=RealDictCursor)

        # Check if student already exists
        cursor.execute(
            "SELECT id FROM biometric_embeddings WHERE student_id = %s",
            (student_id,)
        )
        existing = cursor.fetchone()

        embedding_json = json.dumps(embedding)

        if existing:
            # Update
            cursor.execute(
                """UPDATE biometric_embeddings 
                   SET embedding_data = %s, updated_at = CURRENT_TIMESTAMP 
                   WHERE student_id = %s""",
                (embedding_json, student_id)
            )
            result = {
                "student_id": student_id,
                "filiere_id": filiere_id,
                "status": "UPDATED"
            }
        else:
            # Insert
            cursor.execute(
                """INSERT INTO biometric_embeddings (student_id, embedding_path, embedding_data)
                   VALUES (%s, %s, %s)
                   RETURNING id""",
                (student_id, f"embedding_{student_id}.json", embedding_json)
            )
            result = {
                "student_id": student_id,
                "filiere_id": filiere_id,
                "status": "CREATED"
            }

        conn.commit()
        cursor.close()
        conn.close()

        return result
    except Exception as e:
        logger.error(f"Error saving student embedding: {e}")
        raise


def get_students_by_ids(ids: list) -> list[dict]:
    """
    Retrieve students' embeddings by their IDs from the database.
    """
    if not ids:
        return []

    try:
        conn = get_db_connection()
        cursor = conn.cursor(cursor_factory=RealDictCursor)

        placeholders = ",".join(["%s"] * len(ids))
        cursor.execute(
            f"""SELECT student_id, embedding_data FROM biometric_embeddings 
               WHERE student_id IN ({placeholders})""",
            ids
        )

        rows = cursor.fetchall()
        cursor.close()
        conn.close()

        students = []
        for row in rows:
            students.append({
                "student_id": str(row["student_id"]),
                "embedding": json.loads(row["embedding_data"]) if row["embedding_data"] else []
            })

        return students
    except Exception as e:
        logger.error(f"Error retrieving students: {e}")
        return []


def get_students_by_filiere(filiere_id: int) -> list[dict]:
    """
    Retrieve all enrolled students for a given filiere.
    This would need to join with your student/filiere tables in the backend DB.
    For now, returning empty — backend should handle filiere filtering.
    """
    logger.warning("get_students_by_filiere called but not implemented for DB-only mode")
    return []


def delete_embedding(student_id: str) -> bool:
    """
    Delete a student's embedding from the database.
    """
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            "DELETE FROM biometric_embeddings WHERE student_id = %s",
            (student_id,)
        )

        conn.commit()
        cursor.close()
        conn.close()

        return True
    except Exception as e:
        logger.error(f"Error deleting embedding: {e}")
        return False
