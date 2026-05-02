from pydantic import BaseModel, Field
from typing import Optional
from uuid import UUID


class RecognitionRequest(BaseModel):
    image_base64: str = Field(..., description="Image JPEG encodée en base64")
    eligible_student_ids: list[UUID] = Field(
        ..., description="IDs des étudiants de la filière concernée"
    )


class RecognitionResponse(BaseModel):
    student_id: Optional[UUID] = None
    score: float = Field(..., ge=0.0, le=1.0)
    recognized: bool


class EnrollmentRequest(BaseModel):
    student_id: UUID
    photos_base64: list[str] = Field(
        ..., min_length=3, max_length=5, description="3 à 5 photos du visage"
    )


class EnrollmentResponse(BaseModel):
    student_id: UUID
    success: bool
    message: str


class DeleteEmbeddingRequest(BaseModel):
    student_id: UUID
