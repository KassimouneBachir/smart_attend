from fastapi import APIRouter, UploadFile, File, Form
from typing import Optional

from app.utils.file_validation import validate_image_files
from app.services.face_embedding_service import extract_embedding_from_image
from app.services.student_storage_service import save_or_update_student


router = APIRouter(
    prefix="/api/v1/enrollment",
    tags=["Enrollment"]
)


@router.post("")
async def enroll_student(
    student_id: int = Form(...),
    filiere_id: int = Form(...),
    photo1: UploadFile = File(...),
    photo2: UploadFile = File(...),
    photo3: UploadFile = File(...),
    photo4: Optional[UploadFile] = File(None),
    photo5: Optional[UploadFile] = File(None)
):
    photos = [photo1, photo2, photo3]

    if photo4 is not None:
        photos.append(photo4)

    if photo5 is not None:
        photos.append(photo5)

    validate_image_files(photos)

    embeddings = []

    for photo in photos:
        image_bytes = await photo.read()
        embedding = extract_embedding_from_image(image_bytes)
        embeddings.append(embedding)

    average_embedding = [
        sum(values) / len(values)
        for values in zip(*embeddings)
    ]

    storage_result = save_or_update_student(
        student_id=student_id,
        filiere_id=filiere_id,
        embedding=average_embedding
    )

    return {
        "student_id": student_id,
        "filiere_id": filiere_id,
        "status": "ENROLLED",
        "storage_status": storage_result["status"],
        "embedding_size": len(average_embedding),
        "images_processed": len(photos),
        "filenames": [photo.filename for photo in photos],
        "message": "Student successfully enrolled and stored locally"
    }