from fastapi import APIRouter

router = APIRouter(
    prefix="/health",
    tags=["Health"]
)


@router.get("")
def health_check():
    return {
        "status": "UP",
        "service": "smartattend-ai-service",
        "version": "1.0.0"
    }
