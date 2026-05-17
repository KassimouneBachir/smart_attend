from fastapi import HTTPException


def validate_students_data(students: list) -> None:
    """
    Vérifie que la liste des étudiants envoyée par le backend
    contient bien les champs nécessaires :
    - student_id : entier
    - embedding : liste de nombres
    """

    for index, student in enumerate(students):
        if not isinstance(student, dict):
            raise HTTPException(
                status_code=400,
                detail=f"Student at index {index} must be an object"
            )

        if "student_id" not in student:
            raise HTTPException(
                status_code=400,
                detail=f"Missing student_id at index {index}"
            )

        if "embedding" not in student:
            raise HTTPException(
                status_code=400,
                detail=f"Missing embedding at index {index}"
            )

        if not isinstance(student["student_id"], int):
            raise HTTPException(
                status_code=400,
                detail=f"student_id at index {index} must be an integer"
            )

        if not isinstance(student["embedding"], list):
            raise HTTPException(
                status_code=400,
                detail=f"embedding at index {index} must be a list"
            )

        if len(student["embedding"]) == 0:
            raise HTTPException(
                status_code=400,
                detail=f"embedding at index {index} cannot be empty"
            )

        for value in student["embedding"]:
            if not isinstance(value, (int, float)):
                raise HTTPException(
                    status_code=400,
                    detail=f"embedding at index {index} must contain only numbers"
                )


def validate_threshold(threshold: float) -> None:
    """
    Vérifie que le seuil de reconnaissance est compris entre 0 et 1.
    """

    if threshold < 0 or threshold > 1:
        raise HTTPException(
            status_code=400,
            detail="threshold must be between 0 and 1"
        )