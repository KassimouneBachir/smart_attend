from fastapi import APIRouter

from app.api.v1.endpoints import recognition, enrollment

router = APIRouter(prefix="/api/v1")

router.include_router(recognition.router, prefix="/face", tags=["Recognition"])
router.include_router(enrollment.router, prefix="/face", tags=["Enrollment"])
