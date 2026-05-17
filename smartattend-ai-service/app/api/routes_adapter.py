from fastapi import APIRouter, HTTPException
import base64
from typing import List

from app.services.face_embedding_service import (
    detect_faces_and_extract_embeddings,
    extract_embedding_from_image
)
from app.services.recognition_service import recognize_detected_faces
from app.services.db_service import (
    get_students_by_ids,
    save_or_update_student,
    delete_embedding
)


router = APIRouter()


@router.post("/recognize")
def recognize_json(payload: dict):
    """
    Endpoint JSON compatible avec le client Java backend.
    Corps attendu: { "imageBase64": "...", "allowedStudentIds": ["id1","id2", ...], "threshold": 0.85 }
    Réponse: { "success": bool, "studentId": "...", "confidence": 0.98 }
    """

    image_b64 = payload.get("imageBase64")
    allowed_ids = payload.get("allowedStudentIds", [])
    threshold = payload.get("threshold", 0.85)

    if not image_b64:
        raise HTTPException(status_code=400, detail="imageBase64 is required")

    try:
        image_bytes = base64.b64decode(image_b64)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid base64 image")

    students = []
    if allowed_ids:
        students = get_students_by_ids(allowed_ids)

    try:
        detected_faces = detect_faces_and_extract_embeddings(image_bytes)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Face detection failed: {str(e)}")

    result = recognize_detected_faces(detected_faces=detected_faces, students=students, threshold=threshold)

    # Retourner la première correspondance positive (si existante)
    for match in result.get("matches", []):
        if match.get("status") == "MATCHED" and match.get("student_id") is not None:
            return {
                "success": True,
                "studentId": str(match.get("student_id")),
                "confidence": float(match.get("confidence_score", 0.0)),
                "error": None
            }

    return {
        "success": False,
        "studentId": None,
        "confidence": 0.0,
        "error": "No match found"
    }


@router.post("/enroll")
def enroll_json(payload: dict):
    """
    Endpoint JSON pour enrôler un étudiant.
    Corps attendu: { "studentId": "...", "imagesBase64": ["...","..."], "filiereId": 1 }
    Réponse: { "status": bool, "message": "...", "embeddingPath": "..." }
    """

    student_id = payload.get("studentId")
    images_b64: List[str] = payload.get("imagesBase64", [])
    filiere_id = payload.get("filiereId", 0)

    if not student_id or not images_b64:
        raise HTTPException(status_code=400, detail="studentId and imagesBase64 are required")

    embeddings = []

    for b64 in images_b64:
        try:
            image_bytes = base64.b64decode(b64)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid base64 image in imagesBase64")

        try:
            embedding = extract_embedding_from_image(image_bytes)
            embeddings.append(embedding)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Embedding extraction failed: {str(e)}")

    if not embeddings:
        raise HTTPException(status_code=400, detail="No valid embeddings could be extracted")

    # Moyennage des embeddings
    average_embedding = [
        sum(values) / len(values)
        for values in zip(*embeddings)
    ]

    try:
        saved = save_or_update_student(student_id=student_id, filiere_id=filiere_id, embedding=average_embedding)

        return {
            "status": True,
            "message": f"Student {student_id} enrolled successfully",
            "embeddingPath": f"embedding_{student_id}.json"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Enrollment failed: {str(e)}")


@router.delete("/embeddings/{student_id}")
def delete_embedding_endpoint(student_id: str):
    """
    Delete a student's embedding from the database.
    """
    try:
        success = delete_embedding(student_id)
        if success:
            return {"status": True, "message": "Deleted"}
        else:
            raise HTTPException(status_code=500, detail="Failed to delete embedding")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")
