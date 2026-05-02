-- ─── Extensions ──────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Enums ────────────────────────────────────────────────────────────────────
CREATE TYPE role_enum AS ENUM ('ETUDIANT', 'ENSEIGNANT', 'ADMIN', 'CAPTEUR');
CREATE TYPE session_status_enum AS ENUM ('PLANNED', 'OPEN', 'CLOSED');
CREATE TYPE attendance_status_enum AS ENUM ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED', 'CONTESTED');
CREATE TYPE attendance_method_enum AS ENUM ('FACIAL_RECOGNITION', 'MANUAL_TEACHER', 'MANUAL_ADMIN');

-- ─── Users (base table) ───────────────────────────────────────────────────────
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nom             VARCHAR(100) NOT NULL,
    prenom          VARCHAR(100) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    role            role_enum    NOT NULL,
    actif           BOOLEAN      NOT NULL DEFAULT TRUE,
    failed_login_attempts INT    NOT NULL DEFAULT 0,
    locked_until    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ─── Students ─────────────────────────────────────────────────────────────────
CREATE TABLE filieres (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code             VARCHAR(20) NOT NULL UNIQUE,
    nom              VARCHAR(150) NOT NULL,
    niveau           VARCHAR(50),
    annee_academique VARCHAR(9)
);

CREATE TABLE etudiants (
    user_id           UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    cne               VARCHAR(20) NOT NULL UNIQUE,
    filiere_id        UUID REFERENCES filieres(id),
    embedding_path    VARCHAR(500),
    enrollment_date   DATE,
    biometric_enrolled BOOLEAN NOT NULL DEFAULT FALSE,
    biometric_consent  BOOLEAN NOT NULL DEFAULT FALSE
);

-- ─── Teachers ─────────────────────────────────────────────────────────────────
CREATE TABLE enseignants (
    user_id     UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    grade       VARCHAR(100),
    departement VARCHAR(150),
    mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    mfa_secret  VARCHAR(255)
);

-- ─── Modules ──────────────────────────────────────────────────────────────────
CREATE TABLE modules (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code           VARCHAR(20) NOT NULL UNIQUE,
    nom            VARCHAR(200) NOT NULL,
    volume_horaire INT,
    filiere_id     UUID NOT NULL REFERENCES filieres(id),
    enseignant_id  UUID REFERENCES enseignants(user_id)
);

-- ─── Rooms & Sensors ──────────────────────────────────────────────────────────
CREATE TABLE capteurs (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_token_hash    VARCHAR(255) NOT NULL UNIQUE,
    actif                BOOLEAN NOT NULL DEFAULT TRUE,
    derniere_connexion   TIMESTAMPTZ
);

CREATE TABLE salles (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nom        VARCHAR(100) NOT NULL,
    batiment   VARCHAR(100),
    capacite   INT,
    capteur_id UUID UNIQUE REFERENCES capteurs(id)
);

-- ─── Sessions (Séances) ───────────────────────────────────────────────────────
CREATE TABLE seances (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id          UUID NOT NULL REFERENCES modules(id),
    salle_id           UUID REFERENCES salles(id),
    enseignant_id      UUID NOT NULL REFERENCES enseignants(user_id),
    date_debut         TIMESTAMPTZ NOT NULL,
    date_fin           TIMESTAMPTZ,
    statut             session_status_enum NOT NULL DEFAULT 'PLANNED',
    session_token_hash VARCHAR(255) UNIQUE
);

-- ─── Attendances (Présences) ──────────────────────────────────────────────────
CREATE TABLE presences (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seance_id       UUID NOT NULL REFERENCES seances(id),
    etudiant_id     UUID NOT NULL REFERENCES etudiants(user_id),
    timestamp       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    methode         attendance_method_enum NOT NULL,
    statut          attendance_status_enum NOT NULL DEFAULT 'PRESENT',
    confiance_score NUMERIC(4,3),
    teacher_note    TEXT,
    UNIQUE (seance_id, etudiant_id)
);

-- ─── Notifications ────────────────────────────────────────────────────────────
CREATE TABLE notifications (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    etudiant_id UUID NOT NULL REFERENCES etudiants(user_id),
    type        VARCHAR(50) NOT NULL,
    message     TEXT NOT NULL,
    lu          BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Audit Log ────────────────────────────────────────────────────────────────
CREATE TABLE audit_logs (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID,
    action       VARCHAR(100) NOT NULL,
    resource     VARCHAR(100),
    resource_id  VARCHAR(255),
    ip_address   INET,
    timestamp    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    details_json JSONB
);

-- ─── Indexes ──────────────────────────────────────────────────────────────────
CREATE INDEX idx_presences_seance    ON presences(seance_id);
CREATE INDEX idx_presences_etudiant  ON presences(etudiant_id);
CREATE INDEX idx_seances_module      ON seances(module_id);
CREATE INDEX idx_seances_enseignant  ON seances(enseignant_id);
CREATE INDEX idx_seances_statut      ON seances(statut);
CREATE INDEX idx_audit_logs_user     ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_ts       ON audit_logs(timestamp DESC);
CREATE INDEX idx_notifications_etud  ON notifications(etudiant_id, lu);
