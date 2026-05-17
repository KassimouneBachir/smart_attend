from fastapi import APIRouter, UploadFile, File, Form, HTTPException
import time
import uuid

from app.utils.file_validation import validate_image_files
from app.utils.student_validation import validate_students_data, validate_threshold

from app.services.face_embedding_service import detect_faces_and_extract_embeddings
from app.services.recognition_service import recognize_detected_faces
from app.services.student_storage_service import get_students_by_filiere
from app.services.video_simulation_service import run_video_attendance_simulation


router = APIRouter(
    prefix="/api/v1/recognition",
    tags=["Recognition"]
)


def load_and_validate_students(filiere_id: int) -> list[dict]:
    """
    Récupère les étudiants d'une filière et vérifie leurs données.
    """

    students = get_students_by_filiere(filiere_id)

    if len(students) == 0:
        raise HTTPException(
            status_code=404,
            detail=f"No enrolled students found for filiere_id={filiere_id}"
        )

    validate_students_data(students)

    return students


@router.post("/frame")
async def recognize_frame(
    frame: UploadFile = File(...),
    filiere_id: int = Form(...),
    threshold: float = Form(0.45)
):
    """
    Reconnaissance faciale sur une seule image/frame.
    """

    start_time = time.time()
    request_id = str(uuid.uuid4())

    validate_threshold(threshold)
    validate_image_files([frame])

    students = load_and_validate_students(filiere_id)

    image_bytes = await frame.read()

    detected_faces = detect_faces_and_extract_embeddings(image_bytes)

    result = recognize_detected_faces(
        detected_faces=detected_faces,
        students=students,
        threshold=threshold
    )

    processing_time_ms = int((time.time() - start_time) * 1000)

    return {
        "request_id": request_id,
        "filiere_id": filiere_id,
        "students_loaded": len(students),
        "faces_detected": result["faces_detected"],
        "threshold": threshold,
        "processing_time_ms": processing_time_ms,
        "matches": result["matches"]
    }


@router.post("/video-simulation")
async def recognize_video_simulation(
    video: UploadFile = File(...),
    filiere_id: int = Form(...),
    threshold: float = Form(0.45),
    frame_step_seconds: int = Form(2),
    present_limit_minutes: int = Form(15),
    scan_duration_minutes: int = Form(30)
):
    """
    Simulation complète de présence à partir d'une vidéo.
    """

    start_time = time.time()
    request_id = str(uuid.uuid4())

    validate_threshold(threshold)

    students = load_and_validate_students(filiere_id)

    simulation_result = run_video_attendance_simulation(
        video=video,
        students=students,
        threshold=threshold,
        frame_step_seconds=frame_step_seconds,
        present_limit_minutes=present_limit_minutes,
        scan_duration_minutes=scan_duration_minutes
    )

    processing_time_ms = int((time.time() - start_time) * 1000)

    return {
        "request_id": request_id,
        "filiere_id": filiere_id,
        "students_loaded": len(students),
        "threshold": threshold,
        "video_info": simulation_result["video_info"],
        "scan_rules": simulation_result["scan_rules"],
        "statistics": simulation_result["statistics"],
        "attendance": simulation_result["attendance"],
        "events": simulation_result["events"],
        "processing_time_ms": processing_time_ms
    }