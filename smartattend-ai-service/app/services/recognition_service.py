import numpy as np


def cosine_similarity(embedding1: list[float], embedding2: list[float]) -> float:
    """
    Calcule la similarité cosinus entre deux embeddings.

    Plus le score est proche de 1, plus les deux visages se ressemblent.
    """

    vector1 = np.array(embedding1)
    vector2 = np.array(embedding2)

    dot_product = np.dot(vector1, vector2)

    norm1 = np.linalg.norm(vector1)
    norm2 = np.linalg.norm(vector2)

    if norm1 == 0 or norm2 == 0:
        return 0.0

    similarity = dot_product / (norm1 * norm2)

    return float(similarity)


def find_best_match(
    face_embedding: list[float],
    students: list,
    threshold: float = 0.85
) -> dict:
    """
    Compare un visage détecté avec tous les étudiants de la classe.

    Retourne l'étudiant le plus proche si son score dépasse le threshold.
    Sinon retourne UNKNOWN.
    """

    best_student_id = None
    best_score = 0.0

    for student in students:
        student_embedding = student["embedding"]

        score = cosine_similarity(face_embedding, student_embedding)

        if score > best_score:
            best_score = score
            best_student_id = student["student_id"]

    best_score = round(best_score, 4)

    if best_score >= threshold:
        return {
            "student_id": best_student_id,
            "confidence_score": best_score,
            "status": "MATCHED"
        }

    return {
        "student_id": None,
        "confidence_score": best_score,
        "status": "UNKNOWN"
    }


def recognize_detected_faces(
    detected_faces: list[dict],
    students: list,
    threshold: float = 0.85
) -> dict:
    """
    Reçoit les visages détectés par InsightFace.
    Compare chaque visage avec les étudiants de la classe.
    """

    matches = []

    already_matched_students = set()

    for face in detected_faces:
        face_embedding = face["embedding"]

        available_students = [
            student for student in students
            if student["student_id"] not in already_matched_students
        ]

        if not available_students:
            matches.append({
                "student_id": None,
                "confidence_score": 0.0,
                "status": "UNKNOWN"
            })
            continue

        match = find_best_match(
            face_embedding=face_embedding,
            students=available_students,
            threshold=threshold
        )

        if match["status"] == "MATCHED":
            already_matched_students.add(match["student_id"])

        match["bbox"] = face["bbox"]

        matches.append(match)

    return {
        "faces_detected": len(detected_faces),
        "matches": matches
    }