from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # MinIO
    minio_url: str = "http://localhost:9000"
    minio_access_key: str = "minioadmin"
    minio_secret_key: str = "changeme"
    minio_bucket_embeddings: str = "embeddings"

    # Encryption
    embedding_aes_key: str = ""

    # Recognition
    recognition_threshold: float = 0.85

    # App
    app_name: str = "SmartAttend AI Service"
    debug: bool = False


settings = Settings()
