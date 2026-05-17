-- Migration V3: Add embedding storage for biometric data

-- Améliorer la table presences pour supporter timestamps corrects et scores de confiance
ALTER TABLE presences
ADD COLUMN IF NOT EXISTS recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Créer une table dédiée aux embeddings biométriques
CREATE TABLE IF NOT EXISTS biometric_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL UNIQUE,
    embedding_path VARCHAR(255) NOT NULL,
    embedding_data BYTEA,
    embedding_hash VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES etudiants(user_id) ON DELETE CASCADE
);

-- Créer un index sur student_id pour les recherches rapides
CREATE INDEX idx_biometric_embeddings_student_id ON biometric_embeddings(student_id);

-- Ajout d'une table pour tracker les tentatives échouées d'enrôlement
CREATE TABLE IF NOT EXISTS enrollment_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL,
    attempt_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50),
    error_message TEXT,
    FOREIGN KEY (student_id) REFERENCES etudiants(user_id) ON DELETE CASCADE
);

CREATE INDEX idx_enrollment_attempts_student_id ON enrollment_attempts(student_id);
