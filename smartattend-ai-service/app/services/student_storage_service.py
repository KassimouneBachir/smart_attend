import json
from pathlib import Path
from fastapi import HTTPException


DB_PATH = Path("data/students_db.json")


def load_students() -> list[dict]:
    """
    Charge les étudiants depuis le fichier JSON local.
    """

    if not DB_PATH.exists():
        DB_PATH.parent.mkdir(parents=True, exist_ok=True)
        DB_PATH.write_text("[]", encoding="utf-8")

    with DB_PATH.open("r", encoding="utf-8") as file:
        return json.load(file)


def save_students(students: list[dict]) -> None:
    """
    Sauvegarde la liste des étudiants dans le fichier JSON local.
    """

    DB_PATH.parent.mkdir(parents=True, exist_ok=True)

    with DB_PATH.open("w", encoding="utf-8") as file:
        json.dump(students, file, indent=2)


def save_or_update_student(
    student_id: int,
    filiere_id: int,
    embedding: list[float]
) -> dict:
    """
    Ajoute un nouvel étudiant ou met à jour son embedding s'il existe déjà.
    """

    students = load_students()

    # Normalize student_id as string to support UUIDs or ints
    student_id_str = str(student_id)

    for student in students:
        if str(student.get("student_id")) == student_id_str:
            student["filiere_id"] = filiere_id
            student["embedding"] = embedding

            save_students(students)

            return {
                "student_id": student_id_str,
                "filiere_id": filiere_id,
                "status": "UPDATED"
            }

    new_student = {
        "student_id": student_id_str,
        "filiere_id": filiere_id,
        "embedding": embedding
    }

    students.append(new_student)
    save_students(students)

    return {
        "student_id": student_id,
        "filiere_id": filiere_id,
        "status": "CREATED"
    }


def get_students_by_filiere(filiere_id: int) -> list[dict]:
    """
    Récupère tous les étudiants appartenant à une filière donnée.
    """

    students = load_students()

    result = [
        student for student in students
        if student["filiere_id"] == filiere_id
    ]

    return result


def get_students_by_ids(ids: list) -> list[dict]:
    """
    Récupère les étudiants dont l'ID est présent dans la liste `ids`.
    Les IDs sont comparés en tant que chaînes pour supporter UUIDs.
    """

    if not ids:
        return []

    ids_str = set(str(i) for i in ids)

    students = load_students()

    return [
        student for student in students
        if str(student.get("student_id")) in ids_str
    ]


def get_all_students() -> list[dict]:
    """
    Retourne tous les étudiants enregistrés.
    Utile pour tester.
    """

    return load_students()
