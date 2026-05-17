import cv2
import numpy as np
from fastapi import HTTPException
from insightface.app import FaceAnalysis


face_app = FaceAnalysis(name="buffalo_l")
face_app.prepare(ctx_id=-1, det_size=(640, 640))


def image_bytes_to_cv2(image_bytes: bytes):
    """
    Convertit les bytes reçus par FastAPI en image OpenCV.
    """

    np_array = np.frombuffer(image_bytes, np.uint8)
    image = cv2.imdecode(np_array, cv2.IMREAD_COLOR)

    if image is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid image content"
        )

    return image


def extract_embedding_from_image(image_bytes: bytes) -> list[float]:
    """
    Extrait un vrai embedding facial à partir d'une image.

    Étapes :
    1. lire l'image
    2. détecter les visages
    3. vérifier qu'il y a exactement un visage
    4. récupérer l'embedding du visage
    5. retourner l'embedding sous forme de liste
    """

    image = image_bytes_to_cv2(image_bytes)

    faces = face_app.get(image)

    if len(faces) == 0:
        raise HTTPException(
            status_code=400,
            detail="No face detected in image"
        )

    if len(faces) > 1:
        raise HTTPException(
            status_code=400,
            detail="Multiple faces detected. Enrollment image must contain only one face"
        )

    face = faces[0]

    embedding = face.embedding

    embedding = embedding / np.linalg.norm(embedding)

    return embedding.tolist()


def detect_faces_and_extract_embeddings(image_bytes: bytes) -> list[dict]:
    """
    Utilisé pour la reconnaissance en salle.

    Une frame peut contenir plusieurs visages.
    Donc on retourne une liste d'embeddings, un par visage détecté.
    """

    image = image_bytes_to_cv2(image_bytes)

    faces = face_app.get(image)

    results = []

    for face in faces:
        embedding = face.embedding
        embedding = embedding / np.linalg.norm(embedding)

        x1, y1, x2, y2 = face.bbox.astype(int)

        results.append({
            "bbox": {
                "x1": int(x1),
                "y1": int(y1),
                "x2": int(x2),
                "y2": int(y2)
            },
            "embedding": embedding.tolist()
        })

    return results

import numpy as np


def detect_faces_and_extract_embeddings_from_cv2(image) -> list[dict]:
    """
    Détecte les visages et extrait les embeddings depuis une image OpenCV.

    Cette fonction est utile pour les vidéos, car OpenCV lit une vidéo
    directement sous forme de frames/images OpenCV.
    """

    faces = face_app.get(image)

    results = []

    for face in faces:
        embedding = face.embedding
        embedding = embedding / np.linalg.norm(embedding)

        x1, y1, x2, y2 = face.bbox.astype(int)

        results.append({
            "bbox": {
                "x1": int(x1),
                "y1": int(y1),
                "x2": int(x2),
                "y2": int(y2)
            },
            "embedding": embedding.tolist()
        })

    return results