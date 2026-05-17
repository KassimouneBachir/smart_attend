from fastapi import UploadFile, HTTPException


ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/jpg"]


def validate_image_files(photos: list[UploadFile]) -> None:
    """
    Vérifie que tous les fichiers reçus sont bien des images acceptées.

    Cette fonction ne retourne rien si tout est correct.
    Elle déclenche une erreur HTTP si un fichier est invalide.
    """

    for photo in photos:
        if photo.content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid file type: {photo.content_type}"
            )
