import base64
import io
import logging
from uuid import UUID

import numpy as np

from app.core.config import settings
from app.services.embedding import EmbeddingStore

logger = logging.getLogger(__name__)


class FaceRecognitionService:
    def __init__(self, embedding_store: EmbeddingStore):
        self._store = embedding_store
        self._model = None

    def _load_model(self):
        """Lazy-load InsightFace model on first use."""
        if self._model is None:
            import insightface
            from insightface.app import FaceAnalysis

            self._model = FaceAnalysis(name="buffalo_l", providers=["CPUExecutionProvider"])
            self._model.prepare(ctx_id=0, det_size=(640, 640))
            logger.info("InsightFace model loaded")

    def _decode_image(self, image_base64: str) -> np.ndarray:
        import cv2

        img_bytes = base64.b64decode(image_base64)
        img_array = np.frombuffer(img_bytes, dtype=np.uint8)
        return cv2.imdecode(img_array, cv2.IMREAD_COLOR)

    def _extract_embedding(self, image_base64: str) -> np.ndarray | None:
        self._load_model()
        img = self._decode_image(image_base64)
        faces = self._model.get(img)
        if not faces:
            return None
        # Take the largest face
        face = max(faces, key=lambda f: (f.bbox[2] - f.bbox[0]) * (f.bbox[3] - f.bbox[1]))
        return face.embedding

    def recognize(self, image_base64: str, eligible_student_ids: list[UUID]) -> dict:
        embedding = self._extract_embedding(image_base64)
        if embedding is None:
            return {"student_id": None, "score": 0.0, "recognized": False}

        best_id, best_score = None, 0.0

        for student_id in eligible_student_ids:
            stored = self._store.load(student_id)
            if stored is None:
                continue
            score = float(np.dot(embedding, stored) / (np.linalg.norm(embedding) * np.linalg.norm(stored)))
            if score > best_score:
                best_score = score
                best_id = student_id

        recognized = best_score >= settings.recognition_threshold
        return {
            "student_id": best_id if recognized else None,
            "score": best_score,
            "recognized": recognized,
        }

    def enroll(self, student_id: UUID, photos_base64: list[str]) -> None:
        embeddings = []
        for photo in photos_base64:
            emb = self._extract_embedding(photo)
            if emb is not None:
                embeddings.append(emb)

        if not embeddings:
            raise ValueError("Aucun visage détecté dans les photos fournies")

        mean_embedding = np.mean(embeddings, axis=0)
        mean_embedding /= np.linalg.norm(mean_embedding)
        self._store.save(student_id, mean_embedding)

    def delete_embedding(self, student_id: UUID) -> None:
        self._store.delete(student_id)
