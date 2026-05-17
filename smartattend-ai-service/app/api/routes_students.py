from fastapi import APIRouter

from app.services.student_storage_service import get_all_students, get_students_by_filiere




router = APIRouter(
    prefix="/api/v1/students",
    tags=["Students"]
)


@router.get("")
def list_all_students():
    return {
        "students": get_all_students()
    }


@router.get("/filiere/{filiere_id}")
def list_students_by_filiere(filiere_id: int):
    students = get_students_by_filiere(filiere_id)

    return {
        "filiere_id": filiere_id,
        "count": len(students),
        "students": students
    }