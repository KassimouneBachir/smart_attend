from fastapi import UploadFile, HTTPException


ALLOWED_VIDEO_TYPES = [
    "video/mp4",
    "video/mpeg",
    "video/quicktime",
    "video/x-msvideo"
]


def validate_video_file(video: UploadFile) -> None:
    """
    Vérifie que le fichier reçu est bien une vidéo autorisée.
    """

    if video.content_type not in ALLOWED_VIDEO_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid video type: {video.content_type}"
        )


def validate_video_simulation_params(
    frame_step_seconds: int,
    present_limit_minutes: int,
    scan_duration_minutes: int
) -> None:
    """
    Vérifie que les paramètres de simulation vidéo sont cohérents.
    """

    if frame_step_seconds <= 0:
        raise HTTPException(
            status_code=400,
            detail="frame_step_seconds must be greater than 0"
        )

    if present_limit_minutes <= 0:
        raise HTTPException(
            status_code=400,
            detail="present_limit_minutes must be greater than 0"
        )

    if scan_duration_minutes <= 0:
        raise HTTPException(
            status_code=400,
            detail="scan_duration_minutes must be greater than 0"
        )

    if present_limit_minutes > scan_duration_minutes:
        raise HTTPException(
            status_code=400,
            detail="present_limit_minutes cannot be greater than scan_duration_minutes"
        )