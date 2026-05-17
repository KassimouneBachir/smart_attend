import cv2
import time
import shutil
import tempfile
from pathlib import Path
from fastapi import UploadFile, HTTPException

from app.services.face_embedding_service import detect_faces_and_extract_embeddings_from_cv2
from app.services.recognition_service import recognize_detected_faces
from app.utils.video_validation import (validate_video_file, validate_video_simulation_params)




def initialize_attendance(students: list[dict]) -> dict:
    """
    Initialise tous les étudiants comme ABSENT au début de la simulation.
    """

    attendance = {}

    for student in students:
        attendance[student["student_id"]] = {
            "student_id": student["student_id"],
            "status": "ABSENT",
            "first_detection_second": None,
            "delay_minutes": None,
            "confidence_score": None
        }

    return attendance


def save_upload_video_temporarily(video: UploadFile) -> str:
    """
    Sauvegarde temporairement la vidéo reçue.

    OpenCV a besoin d'un chemin fichier pour lire la vidéo.
    """

    suffix = Path(video.filename).suffix or ".mp4"

    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_video:
        shutil.copyfileobj(video.file, temp_video)
        return temp_video.name


def compute_attendance_statistics(attendance_list: list[dict]) -> dict:
    """
    Calcule le nombre de présents, retards et absents.
    """

    present_count = len([
        item for item in attendance_list
        if item["status"] == "PRESENT"
    ])

    late_count = len([
        item for item in attendance_list
        if item["status"] == "LATE"
    ])

    absent_count = len([
        item for item in attendance_list
        if item["status"] == "ABSENT"
    ])

    return {
        "present_count": present_count,
        "late_count": late_count,
        "absent_count": absent_count
    }


def run_video_attendance_simulation(
    video: UploadFile,
    students: list[dict],
    threshold: float,
    frame_step_seconds: int,
    present_limit_minutes: int,
    scan_duration_minutes: int
) -> dict:
    """
    Lance la simulation complète de présence à partir d'une vidéo.

    Cette fonction :
    - lit la vidéo
    - analyse une frame toutes les X secondes
    - détecte les visages
    - compare avec les étudiants enrôlés
    - marque PRESENT / LATE / ABSENT
    """

    validate_video_file(video)

    validate_video_simulation_params(
        frame_step_seconds=frame_step_seconds,
        present_limit_minutes=present_limit_minutes,
        scan_duration_minutes=scan_duration_minutes
    )

    attendance = initialize_attendance(students)

    temp_video_path = save_upload_video_temporarily(video)

    cap = cv2.VideoCapture(temp_video_path)

    if not cap.isOpened():
        raise HTTPException(
            status_code=400,
            detail="Could not open video file"
        )

    fps = cap.get(cv2.CAP_PROP_FPS)

    if fps <= 0:
        fps = 25

    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    video_duration_seconds = int(total_frames / fps)

    max_scan_seconds = scan_duration_minutes * 60
    present_limit_seconds = present_limit_minutes * 60

    effective_duration_seconds = min(video_duration_seconds, max_scan_seconds)

    frame_interval = int(fps * frame_step_seconds)

    if frame_interval <= 0:
        frame_interval = 1

    analyzed_frames = 0
    total_faces_detected = 0
    events = []

    current_frame_index = 0

    while True:
        success, frame = cap.read()

        if not success:
            break

        current_second = int(current_frame_index / fps)

        if current_second > effective_duration_seconds:
            break

        should_analyze = current_frame_index % frame_interval == 0

        if should_analyze:
            analyzed_frames += 1

            detected_faces = detect_faces_and_extract_embeddings_from_cv2(frame)

            total_faces_detected += len(detected_faces)

            if len(detected_faces) > 0:
                result = recognize_detected_faces(
                    detected_faces=detected_faces,
                    students=students,
                    threshold=threshold
                )

                for match in result["matches"]:
                    if match["status"] != "MATCHED":
                        continue

                    student_id = match["student_id"]

                    if attendance[student_id]["status"] != "ABSENT":
                        continue

                    if current_second <= present_limit_seconds:
                        attendance[student_id]["status"] = "PRESENT"
                        delay_minutes = 0
                    else:
                        attendance[student_id]["status"] = "LATE"
                        delay_seconds = current_second - present_limit_seconds
                        delay_minutes = int(delay_seconds / 60)

                    attendance[student_id]["first_detection_second"] = current_second
                    attendance[student_id]["delay_minutes"] = delay_minutes
                    attendance[student_id]["confidence_score"] = match["confidence_score"]

                    events.append({
                        "second": current_second,
                        "minute": round(current_second / 60, 2),
                        "student_id": student_id,
                        "status": attendance[student_id]["status"],
                        "confidence_score": match["confidence_score"],
                        "bbox": match.get("bbox")
                    })

        current_frame_index += 1

    cap.release()

    attendance_list = list(attendance.values())

    attendance_stats = compute_attendance_statistics(attendance_list)

    return {
        "video_info": {
            "filename": video.filename,
            "fps": fps,
            "total_frames": total_frames,
            "video_duration_seconds": video_duration_seconds,
            "effective_duration_seconds": effective_duration_seconds
        },
        "scan_rules": {
            "frame_step_seconds": frame_step_seconds,
            "present_limit_minutes": present_limit_minutes,
            "scan_duration_minutes": scan_duration_minutes
        },
        "statistics": {
            "analyzed_frames": analyzed_frames,
            "total_faces_detected": total_faces_detected,
            "present_count": attendance_stats["present_count"],
            "late_count": attendance_stats["late_count"],
            "absent_count": attendance_stats["absent_count"]
        },
        "attendance": attendance_list,
        "events": events
    }