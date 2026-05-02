from functools import lru_cache

from app.services.embedding import EmbeddingStore
from app.services.face_recognition import FaceRecognitionService


@lru_cache(maxsize=1)
def _get_embedding_store() -> EmbeddingStore:
    return EmbeddingStore()


@lru_cache(maxsize=1)
def get_recognition_service() -> FaceRecognitionService:
    return FaceRecognitionService(_get_embedding_store())
