from fastapi import APIRouter, Depends, HTTPException, status

from app.schemas.recognition import EnrollmentRequest, EnrollmentResponse, DeleteEmbeddingRequest
from app.services.face_recognition import FaceRecognitionService
from app.api.v1.dependencies import get_recognition_service

router = APIRouter()


@router.post("/enroll", response_model=EnrollmentResponse)
async def enroll_student(
    body: EnrollmentRequest,
    service: FaceRecognitionService = Depends(get_recognition_service),
) -> EnrollmentResponse:
    try:
        service.enroll(body.student_id, body.photos_base64)
        return EnrollmentResponse(
            student_id=body.student_id,
            success=True,
            message="Enrôlement biométrique réussi",
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))


@router.delete("/enroll/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_embedding(
    student_id: str,
    service: FaceRecognitionService = Depends(get_recognition_service),
) -> None:
    from uuid import UUID
    service.delete_embedding(UUID(student_id))
