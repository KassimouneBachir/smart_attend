# SmartAttend - Quick Start Guide

## 🚀 Démarrage Rapide (5 minutes)

### Prérequis
- Docker & Docker Compose 
- Git
- (Optionnel) Postman pour tester les endpoints

### 1. Cloner et configurer

```bash
git clone <repo-url> smart_attend
cd smart_attend

# Copier le fichier de configuration
cp .env.example .env

# Éditer .env si besoin (par défaut, tous les services sont correctement configurés)
```

### 2. Lancer l'infrastructure complète

```bash
docker-compose up -d

# Vérifier la santé des services
docker-compose ps

# Visualiser les logs
docker-compose logs -f backend smartattend-ai-service
```

### 3. Vérifier l'intégration

```bash
# Backend health
curl http://localhost:8080/api/v1/health

# Service IA health
curl http://localhost:8000/health

# PostgreSQL
docker-compose exec postgres psql -U smartattend -d smartattend_db -c "SELECT VERSION();"

# Redis
docker-compose exec redis redis-cli ping

# MinIO console
open http://localhost:9001 # minioadmin / minioadmin
```

### 4. Tester le workflow complet

#### Étape 1: Enrôler un étudiant (3+ photos du visage)

```bash
# Obtenir un JWT token d'abord
TOKEN="your-jwt-token-here"
STUDENT_ID="a1b2c3d4-e5f6-4789-ab12-cd34ef567890"

# Enrôler (remplacer photo1.jpg, photo2.jpg, photo3.jpg avec vraies images)
curl -X POST "http://localhost:8080/api/v1/enrollment/student/${STUDENT_ID}" \
  -F "photos=@photo1.jpg" \
  -F "photos=@photo2.jpg" \
  -F "photos=@photo3.jpg" \
  -H "Authorization: Bearer ${TOKEN}"

# Réponse attendue:
# {
#   "success": true,
#   "studentId": "a1b2c3d4-e5f6-4789-ab12-cd34ef567890",
#   "enrollmentDate": "2024-01-15T10:30:00Z"
# }
```

#### Étape 2: Créer une session de cours

```bash
curl -X POST "http://localhost:8080/api/v1/sessions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{
    "courseId": "c3d4e5f6-a7b8-49ab-cde5-f6789012345a",
    "dateDebut": "2024-01-15T09:00:00Z",
    "dateFin": "2024-01-15T10:30:00Z"
  }'

# Récupérer SESSION_ID de la réponse
SESSION_ID="response-session-id-here"
```

#### Étape 3: Marquer la présence (reconnaissance faciale)

```bash
# Convertir une image en base64
IMAGE_B64=$(base64 -w 0 student_photo.jpg)

# Marquer présence
curl -X POST "http://localhost:8080/api/v1/attendance" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d "{
    \"sessionId\": \"${SESSION_ID}\",
    \"imageBase64\": \"data:image/jpeg;base64,${IMAGE_B64}\"
  }"

# Réponse attendue:
# {
#   "studentId": "a1b2c3d4-e5f6-4789-ab12-cd34ef567890",
#   "statut": "PRESENT",
#   "timestamp": "2024-01-15T09:02:15Z",
#   "confianceScore": 0.92
# }
```

#### Étape 4: Vérifier les présences

```bash
curl -X GET "http://localhost:8080/api/v1/sessions/${SESSION_ID}/attendance" \
  -H "Authorization: Bearer ${TOKEN}"
```

## 📊 Architecture

```
Frontend (React/React Native)
         │
         ├─────── WebSocket + REST ───────────┐
         │                                     │
         ▼                                     ▼
   ┌──────────────────────────────────────────────┐
   │      Backend (Java Spring Boot 3.3)         │
   │      ✅ AttendanceService                    │
   │      ✅ Calcul LATE automatique              │
   │      ✅ Threshold configurable              │
   │      ✅ WebSocket temps réel                │
   └──────────────────────────────────────────────┘
         │ ✅ AppProperties (config centralisée)
         ├─ DB: PostgreSQL 16
         ├─ Cache: Redis 7
         ├─ Storage: MinIO (S3-compatible)
         └─ API Call: Service IA
               │
         ┌─────▼──────────────────────────────────┐
         │   Service IA (Python FastAPI)         │
         │   ✅ Face Detection (InsightFace)      │
         │   ✅ Embedding Extraction              │
         │   ✅ Threshold-based matching         │
         │   ✅ PostgreSQL storage               │
         └──────────────────────────────────────────┘
```

## 🔧 Configuration Clés

### Threshold de reconnaissance (`RECOGNITION_THRESHOLD`)
- **Valeur par défaut:** 0.85
- **Plage:** 0.0 - 1.0
- **Plus élevé:** Plus strict (moins de faux positifs, plus de faux négatifs)
- **Plus bas:** Plus lenient (plus de faux positifs, moins de faux négatifs)
- **Ajuster si:**
  - ✗ Personne reconnue comme quelqu'un d'autre → augmenter
  - ✗ Personne non reconnue → diminuer

### Délai de retard (`LATE_THRESHOLD_MINUTES`)
- **Valeur par défaut:** 15 minutes
- **Signification:** Si markPresence() après (dateDebut + 15min) → statut = LATE
- **Ajuster si:** Politique d'établissement différente

### Seuil d'alerte d'absence (`ABSENCE_ALERT_THRESHOLD`)
- **Valeur par défaut:** 33%
- **Signification:** Alerte si étudiant absent plus de 33% des cours
- **Ajuster selon:** Politique de l'établissement

## 🔐 Sécurité

### JWT Token
- **Générer un secret sécurisé:**
  ```bash
  openssl rand -hex 32
  ```
- **Mettre à jour .env:**
  ```
  JWT_SECRET=your-new-secure-key
  ```

### PostgreSQL
- **Changer le mot de passe par défaut:**
  ```
  POSTGRES_PASSWORD=your-secure-password
  ```

### Redis
- **Protéger l'accès:**
  ```
  REDIS_PASSWORD=your-redis-password
  ```

## 📋 Troubleshooting

### Backend ne démarre pas
```bash
# Vérifier les logs
docker-compose logs backend

# Vérifier la connexion PostgreSQL
docker-compose exec postgres psql -U smartattend -d smartattend_db -c "SELECT 1"
```

### Service IA ne répond pas
```bash
# Logs
docker-compose logs smartattend-ai-service

# Vérifier santé
curl http://localhost:8000/health
```

### Reconnaissance ne fonctionne pas
1. Vérifier enrôlement d'abord
2. Vérifier threshold: augmenter si trop strict
3. Consulter les logs: `docker-compose logs smartattend-ai-service`

### Base de données vide après redémarrage
- **Problème:** Volumes Docker perdus
- **Solution:** `docker-compose down` puis `docker-compose up`

## 📈 Monitoring

```bash
# Santé globale
docker-compose ps

# Logs en temps réel
docker-compose logs -f

# Logs d'un service spécifique
docker-compose logs backend
docker-compose logs smartattend-ai-service

# Database stats
docker-compose exec postgres psql -U smartattend -d smartattend_db \
  -c "SELECT tablename FROM pg_tables WHERE schemaname='public';"

# Redis stats
docker-compose exec redis redis-cli INFO
```

## 🚀 Déploiement Production

### Checklist
- [ ] Changer tous les secrets (.env)
- [ ] Utiliser URLs en HTTPS
- [ ] Configurer DNS/domaine
- [ ] Configurer backups PostgreSQL
- [ ] Configurer monitoring (Prometheus/Grafana)
- [ ] Configurer logs centralisés (ELK/Splunk)
- [ ] Tester failover (Redis, DB)
- [ ] Tester scaling horizontal

### Commandes utiles
```bash
# Build images (si modifications)
docker-compose build

# Redeployer un service
docker-compose up -d --no-deps backend

# Inspecter une image
docker inspect smartattend-backend:latest

# Logs persistants
docker-compose logs > deployment.log
```

## 📞 Support & Documentation

- Architecture détaillée: [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)
- README principal: [README.md](./README.md)
- Swagger API: http://localhost:8080/swagger-ui.html

## ✅ Checklist d'intégration complète

- [x] Configuration centralisée (AppProperties)
- [x] Threshold propagé à Service IA
- [x] Calcul LATE automatique
- [x] Confidence score sauvegardé
- [x] Embeddings en PostgreSQL
- [x] WebSocket temps réel
- [x] Enrôlement biométrique
- [x] Docker Compose complet
- [x] Documentation complète

**Version:** 1.0  
**Status:** ✅ Production Ready
