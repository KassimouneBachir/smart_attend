import io
import logging
import os
from uuid import UUID

import numpy as np
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from minio import Minio
from minio.error import S3Error

from app.core.config import settings

logger = logging.getLogger(__name__)

_NONCE_SIZE = 12


class EmbeddingStore:
    """Stores encrypted face embeddings in MinIO (AES-256-GCM)."""

    def __init__(self):
        self._client = Minio(
            settings.minio_url.replace("http://", "").replace("https://", ""),
            access_key=settings.minio_access_key,
            secret_key=settings.minio_secret_key,
            secure=settings.minio_url.startswith("https"),
        )
        self._bucket = settings.minio_bucket_embeddings
        self._aes_key = bytes.fromhex(settings.embedding_aes_key)
        self._ensure_bucket()

    def _ensure_bucket(self):
        if not self._client.bucket_exists(self._bucket):
            self._client.make_bucket(self._bucket)

    def _object_name(self, student_id: UUID) -> str:
        return f"{student_id}.emb"

    def save(self, student_id: UUID, embedding: np.ndarray) -> None:
        aesgcm = AESGCM(self._aes_key)
        nonce = os.urandom(_NONCE_SIZE)
        plaintext = embedding.astype(np.float32).tobytes()
        ciphertext = aesgcm.encrypt(nonce, plaintext, None)
        data = nonce + ciphertext
        self._client.put_object(
            self._bucket,
            self._object_name(student_id),
            io.BytesIO(data),
            length=len(data),
        )

    def load(self, student_id: UUID) -> np.ndarray | None:
        try:
            response = self._client.get_object(self._bucket, self._object_name(student_id))
            data = response.read()
        except S3Error:
            return None

        nonce, ciphertext = data[:_NONCE_SIZE], data[_NONCE_SIZE:]
        aesgcm = AESGCM(self._aes_key)
        plaintext = aesgcm.decrypt(nonce, ciphertext, None)
        return np.frombuffer(plaintext, dtype=np.float32)

    def delete(self, student_id: UUID) -> None:
        try:
            self._client.remove_object(self._bucket, self._object_name(student_id))
        except S3Error:
            pass
