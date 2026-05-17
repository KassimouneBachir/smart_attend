from fastapi import FastAPI
from app.api.routes_health import router as health_router
from app.api.routes_enrollment import router as enrollment_router
from app.api.routes_recognition import router as recognition_router
from app.api.routes_students import router as students_router
from app.api.routes_adapter import router as adapter_router


app = FastAPI(
    title="SmartAttend AI Service",
    description="Service IA de reconnaissance faciale pour SmartAttend",
    version="1.0.0"
)

app.include_router(health_router)
app.include_router(enrollment_router)
app.include_router(recognition_router)
app.include_router(students_router)
app.include_router(adapter_router)



@app.get("/")
def root():
    return {
        "message": "SmartAttend AI Service is running"
    }
