from fastapi import APIRouter, Depends, HTTPException, status

from app.schemas.recognition import RecognitionRequest, RecognitionResponse
from app.services.face_recognition import FaceRecognitionService
from app.api.v1.dependencies import get_recognition_service

router = APIRouter()


@router.post("/recognize", response_model=RecognitionResponse)
async def recognize_face(
    body: RecognitionRequest,
    service: FaceRecognitionService = Depends(get_recognition_service),
) -> RecognitionResponse:
    result = service.recognize(body.image_base64, body.eligible_student_ids)
    return RecognitionResponse(**result)
