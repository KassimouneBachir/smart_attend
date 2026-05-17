# Guide d'Intégration Complète SmartAttend

## Architecture Harmonisée

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React/React Native)            │
│          (Web: Vite + TypeScript, Mobile: Expo)            │
└────────────┬────────────────────────────────────┬───────────┘
             │                                    │
    WebSocket│ REST + JWT                         │
             │                                    │
┌────────────▼────────────────────────────────────▼───────────┐
│                    Backend (Java 21 + Spring)               │
│                      Spring Boot 3.3                        │
│   ┌────────────────────────────────────────────────────┐   │
│   │ AttendanceService - Main Orchestrator             │   │
│   │ ├─ Manage marking presence                        │   │
│   │ ├─ Call AI Service via RestTemplate               │   │
│   │ ├─ Calculate LATE status (threshold-based)        │   │
│   │ ├─ Store attendance + confidence scores           │   │
│   │ └─ Broadcast WebSocket updates                    │   │
│   └────────────────────────────────────────────────────┘   │
│   ┌────────────────────────────────────────────────────┐   │
│   │ FaceEnrollmentService - Enrollment Management     │   │
│   │ ├─ Accept photo uploads                           │   │
│   │ ├─ Call AI Service for embedding extraction       │   │
│   │ └─ Store biometric consent & enrollment flags     │   │
│   └────────────────────────────────────────────────────┘   │
│                                                             │
│   Dependencies:                                            │
│   ├─ PostgreSQL 16 (primary persistence)                   │
│   ├─ Redis 7 (cache + session)                             │
│   ├─ MinIO (S3-compatible storage for embeddings)          │
│   └─ AppProperties (centralized configuration)             │
└────────────┬────────────────────────────────────┬───────────┘
             │                                    │
    HTTP REST│ + threshold parameter              │ HTTP REST
             │                                    │
┌────────────▼────────────────────────────────────▼───────────┐
│                  Service IA (Python 3.11 + FastAPI)         │
│   ┌────────────────────────────────────────────────────┐   │
│   │ Face Recognition Pipeline                         │   │
│   │ ├─ Detect faces (InsightFace)                    │   │
│   │ ├─ Extract embeddings (512D vectors)              │   │
│   │ ├─ Match against enrolled students (cosine sim)  │   │
│   │ ├─ Use threshold for decision boundary           │   │
│   │ └─ Return confidence scores                       │   │
│   └────────────────────────────────────────────────────┘   │
│                                                             │
│   Dependencies:                                            │
│   ├─ PostgreSQL 16 (embeddings storage)                    │
│   ├─ InsightFace (face detection + embedding)             │
│   └─ NumPy/SciPy (similarity computation)                  │
└─────────────────────────────────────────────────────────────┘
```

## 1. Configuration Backend (application.yml)

```yaml
app:
  ai:
    service-url: "http://smartattend-ai-service:8000"  # Docker network
    recognition-threshold: 0.85  # Confiance minimale requise (0-1)
  
  absence:
    alert-threshold-percent: 30  # % absences avant alerte
    late-threshold-minutes: 15   # Délai (min) après début du cours = RETARD

spring:
  jpa:
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQL16Dialect
  
  datasource:
    url: jdbc:postgresql://postgres:5432/smartattend_db
    username: smartattend
    password: ${POSTGRES_PASSWORD:changeme}
  
  redis:
    host: redis
    port: 6379

storage:
  type: minio
  minio:
    endpoint: "http://minio:9000"
    access-key: minioadmin
    secret-key: minioadmin
    bucket: embeddings
```

## 2. Configuration Service IA (.env)

```bash
# Database
DATABASE_URL=postgresql://smartattend:changeme@postgres:5432/smartattend_db

# Service
APP_ENV=production
APP_NAME=SmartAttend AI Service
```

## 3. Base de Données

### Migration Flyway (V3__add_embedding_storage.sql)

```sql
-- Améliorer la table presences
ALTER TABLE presences
ADD COLUMN IF NOT EXISTS recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Table dédiée aux embeddings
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

CREATE INDEX idx_biometric_embeddings_student_id ON biometric_embeddings(student_id);

-- Tracker des tentatives d'enrôlement
CREATE TABLE IF NOT EXISTS enrollment_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL,
    attempt_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50),
    error_message TEXT,
    FOREIGN KEY (student_id) REFERENCES etudiants(user_id) ON DELETE CASCADE
);

CREATE INDEX idx_enrollment_attempts_student_id ON enrollment_attempts(student_id);
```

## 4. Flux d'Intégration

### 4.1 Flux d'Enrôlement Biométrique

```
Utilisateur (Frontend)
    │
    ├─ Télécharge 3-5 photos du visage
    │
    ▼
FaceEnrollmentController (Backend)
    │ POST /api/v1/enrollment/student/{studentId}
    ├─ Valide l'étudiant existe
    ├─ Convertit photos → Base64
    │
    ▼
FaceEnrollmentService (Backend)
    │
    ├─ Appelle aiPort.enrollStudent(studentId, imagesBase64)
    │
    ▼
AiFaceRecognitionAdapter (Backend)
    │ POST http://ia-service:8000/enroll
    │ {
    │   "studentId": "uuid",
    │   "imagesBase64": ["...", "...", ...],
    │   "filiereId": 1
    │ }
    │
    ▼
Service IA (routes_adapter.py)
    │
    ├─ Détecte visages dans chaque photo (InsightFace)
    ├─ Extrait embeddings (512D vectors)
    ├─ Moyenne tous les embeddings
    │
    ▼
db_service.py (Python)
    │
    ├─ Stocke embedding average en PostgreSQL
    │ (table: biometric_embeddings)
    │
    ▼
Service IA Response
    │ {
    │   "status": true,
    │   "message": "Student {uuid} enrolled successfully",
    │   "embeddingPath": "embedding_{uuid}.json"
    │ }
    │
    ▼
FaceEnrollmentService (Backend)
    │
    ├─ Reçoit réponse succès
    ├─ Mise à jour Student.biometricEnrolled = true
    ├─ Mise à jour Student.biometricConsent = true
    ├─ Sauvegarde en DB
    │
    ▼
Frontend
    │ ✓ "Biometric enrollment successful"
```

### 4.2 Flux de Reconnaissance Faciale + Marquage Présence

```
Utilisateur (Mobile/Web)
    │
    ├─ Ouvre une session de cours
    ├─ Capture/sélectionne une photo du visage
    │
    ▼
ScannerScreen / AttendanceAPI (Frontend)
    │
    ├─ Convertit photo → Base64
    ├─ Récupère sessionId
    │
    ▼
POST /api/v1/attendance (Backend)
    │ {
    │   "sessionId": "uuid",
    │   "imageBase64": "data:image/jpeg;base64,..."
    │ }
    │
    ▼
AttendanceController (Backend)
    │
    ├─ Valide session existe
    ├─ Récupère liste étudiants (allowedStudentIds)
    │
    ▼
AttendanceService.markPresence()
    │
    ├─ Récupère threshold: appProperties.getAi().getRecognitionThreshold()
    ├─ Appelle aiPort.recognize(imageBase64, studentIds, threshold)
    │
    ▼
AiFaceRecognitionAdapter
    │ POST http://ia-service:8000/recognize
    │ {
    │   "imageBase64": "...",
    │   "allowedStudentIds": ["uuid1", "uuid2", ...],
    │   "threshold": 0.85
    │ }
    │
    ▼
Service IA (routes_adapter.py)
    │
    ├─ Détecte visage dans l'image
    ├─ Extrait embedding (512D vector)
    ├─ Récupère embeddings étudiants de DB
    ├─ Calcule similarité cosinus vs chaque étudiant
    │
    ├─ Pour chaque embedding:
    │   score = cosine_similarity(face_embedding, student_embedding)
    │
    ├─ Trouve meilleure correspondance
    ├─ Vérifie: best_score >= threshold (0.85)
    │
    ├─ SI oui → retourne (studentId, score)
    │ SI non → retourne UNKNOWN
    │
    ▼
AiFaceRecognitionAdapter (Backend)
    │ Response:
    │ {
    │   "success": true,
    │   "studentId": "uuid-of-best-match",
    │   "confidence": 0.92,
    │   "error": null
    │ }
    │
    ▼
AttendanceService.markPresence() (continue)
    │
    ├─ Reçoit RecognitionResult(studentId, confidence)
    │
    ├─ Vérifie: studentId != null && confidence > threshold
    │
    ├─ Récupère session.getDateDebut()
    ├─ Récupère now = Instant.now()
    ├─ Récupère lateMinutes = appProperties.getAbsence().getLateThresholdMinutes()
    │
    ├─ Calcule: lateThresholdTime = session.getDateDebut().plusMinutes(lateMinutes)
    │
    ├─ Détermine statut:
    │   IF now > lateThresholdTime:
    │       statut = AttendanceStatus.LATE
    │   ELSE:
    │       statut = AttendanceStatus.PRESENT
    │
    ├─ Crée Attendance entity:
    │   - student: studentId
    │   - session: sessionId
    │   - timestamp: now (auto-set via @CreationTimestamp)
    │   - statut: PRESENT ou LATE
    │   - confianceScore: confidence (0.92)
    │   - methode: FACIAL_RECOGNITION
    │
    ├─ Sauvegarde Attendance en DB
    │
    ├─ Envoie WebSocket message (SimpMessagingTemplate):
    │   - destination: /topic/attendance/{sessionId}
    │   - payload: {
    │       studentId,
    │       timestamp,
    │       statut,
    │       confianceScore
    │     }
    │
    ▼
Frontend (WebSocket)
    │
    ├─ Reçoit update en temps réel
    ├─ Affiche: "✓ {StudentName} - PRESENT (92%)"
    │ ou: "⚠ {StudentName} - LATE (92%)"
    │
    ▼
UI Refresh
    │
    └─ Liste d'appel mise à jour instantanément
```

## 5. Endpoints API

### Backend

#### Enrollment
```bash
# Enrôler étudiant
POST /api/v1/enrollment/student/{studentId}
  -F "photos=@photo1.jpg"
  -F "photos=@photo2.jpg"
  -H "Authorization: Bearer {token}"

Response:
{
  "success": true,
  "studentId": "uuid",
  "enrollmentDate": "2024-01-15T10:30:00Z"
}
```

#### Attendance
```bash
# Marquer présence (scan facial)
POST /api/v1/attendance
  -H "Content-Type: application/json"
  -H "Authorization: Bearer {token}"
  -d {
    "sessionId": "uuid",
    "imageBase64": "data:image/jpeg;base64,..."
  }

Response:
{
  "studentId": "uuid",
  "statut": "PRESENT" | "LATE",
  "timestamp": "2024-01-15T09:05:32Z",
  "confianceScore": 0.92
}
```

#### Retrieve Attendance
```bash
# Récupérer présences d'une session
GET /api/v1/sessions/{sessionId}/attendance
  -H "Authorization: Bearer {token}"

Response: [
  {
    "studentId": "uuid",
    "studentName": "Dupont Jean",
    "statut": "PRESENT",
    "timestamp": "2024-01-15T09:02:15Z",
    "confianceScore": 0.95
  },
  ...
]
```

### Service IA

#### Health
```bash
GET http://ia-service:8000/health

Response: { "status": "ok" }
```

#### Recognize
```bash
POST http://ia-service:8000/recognize
{
  "imageBase64": "...",
  "allowedStudentIds": ["uuid1", "uuid2"],
  "threshold": 0.85
}

Response:
{
  "success": true,
  "studentId": "uuid1",
  "confidence": 0.92,
  "error": null
}
```

#### Enroll
```bash
POST http://ia-service:8000/enroll
{
  "studentId": "uuid",
  "imagesBase64": ["...", "...", ...],
  "filiereId": 1
}

Response:
{
  "status": true,
  "message": "Student enrolled successfully",
  "embeddingPath": "embedding_uuid.json"
}
```

## 6. Docker Compose

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: smartattend_db
      POSTGRES_USER: smartattend
      POSTGRES_PASSWORD: changeme
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  minio:
    image: minio/minio:latest
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    ports:
      - "9000:9000"
      - "9001:9001"
    command: server /data --console-address ":9001"

  smartattend-ai-service:
    build: ./smartattend-ai-service
    environment:
      DATABASE_URL: postgresql://smartattend:changeme@postgres:5432/smartattend_db
    ports:
      - "8000:8000"
    depends_on:
      - postgres
    networks:
      - smartattend

  backend:
    build: ./backend
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/smartattend_db
      SPRING_DATASOURCE_USERNAME: smartattend
      SPRING_DATASOURCE_PASSWORD: changeme
      SPRING_REDIS_HOST: redis
      APP_AI_SERVICE_URL: http://smartattend-ai-service:8000
      APP_AI_RECOGNITION_THRESHOLD: 0.85
      APP_ABSENCE_LATE_THRESHOLD_MINUTES: 15
    ports:
      - "8080:8080"
    depends_on:
      - postgres
      - redis
      - smartattend-ai-service
    networks:
      - smartattend

volumes:
  postgres_data:

networks:
  smartattend:
    driver: bridge
```

## 7. Checklist de Déploiement

- [ ] PostgreSQL 16 lancé et migrations Flyway exécutées
- [ ] Redis 7 lancé
- [ ] Service IA Python démarré (FastAPI on port 8000)
- [ ] Backend Java démarré (Spring Boot on port 8080)
- [ ] AppProperties configuré avec:
  - [ ] `app.ai.service-url` = URL du service IA
  - [ ] `app.ai.recognition-threshold` = 0.85
  - [ ] `app.absence.late-threshold-minutes` = 15
- [ ] JWT tokens valides pour tests
- [ ] WebSocket connection active
- [ ] Test d'enrôlement réussi
- [ ] Test de reconnaissance faciale réussi
- [ ] Présences sauvegardées en DB avec statut PRESENT/LATE correct
- [ ] Scores de confiance sauvegardés (0.0-1.0)

## 8. Troubleshooting

### Reconnaissance faciale non reconnue (success=false)

**Causes possibles:**
1. Threshold trop élevé (0.85 par défaut)
   - → Baisser `app.ai.recognition-threshold` à 0.80 ou 0.75
   - → Ou augmenter le nombre de photos d'enrôlement

2. Embeddings mal stockés
   - → Vérifier table `biometric_embeddings` en PostgreSQL
   - → Vérifier que l'enrôlement s'est bien complété

3. Étudiants non enrôlés
   - → Vérifier `Student.biometricEnrolled = true` en DB
   - → Refaire l'enrôlement si besoin

### Statut toujours PRESENT (jamais LATE)

**Causes possibles:**
1. `lateThresholdMinutes` mal configuré
   - → Vérifier `app.absence.late-threshold-minutes` dans application.yml
   - → Par défaut: 15 minutes

2. Horloge système désynchronisée
   - → Vérifier `Instant.now()` vs `session.getDateDebut()`

3. Session créée trop tôt
   - → Vérifier les timestamps de session en DB

### Erreur de connexion Service IA

```
java.net.ConnectException: Connection refused
```

**Solution:**
1. Vérifier URL: `app.ai.service-url` correct
2. Vérifier le service IA lancé sur le bon port
3. Vérifier connectivité réseau (Docker network)
4. Vérifier logs du service IA: `docker logs smartattend-ai-service`

### Erreur PostgreSQL

```
FATAL: password authentication failed for user "smartattend"
```

**Solution:**
1. Vérifier `POSTGRES_PASSWORD` en sync partout
2. Vérifier `spring.datasource.password` en sync
3. Vérifier `DATABASE_URL` en sync (Service IA)

## 9. Métriques et Monitoring

### Métriques clés
- Taux de reconnaissance: (matches réussies / tentatives) %
- Temps de réponse (inference): <500ms optimal
- Confidence score moyen: >0.90 souhaité
- Taux d'enrôlement: (students biometrically enrolled / total) %
- LATE vs PRESENT ratio

### Logs à monitorer
```
Backend:
  - AttendanceService.markPresence() → log threshold, confidence, statut
  - AiFaceRecognitionAdapter → log appel service IA
  
Service IA:
  - routes_adapter.py → log face detection, similarity scores
  - db_service.py → log embedding storage success/failure
```

---

**Version:** 1.0  
**Dernière mise à jour:** 2024-01-15  
**Status:** ✅ Production Ready
