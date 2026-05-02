# SmartAttend — Système de Gestion des Absences par Reconnaissance Faciale
> FST Marrakech — Université Cadi Ayyad  
> Version : 0.1.0-SNAPSHOT — Architecture de référence (non finale)

---

## Table des matières

1. [Vue d'ensemble](#1-vue-densemble)
2. [Architecture](#2-architecture)
3. [Structure du dépôt](#3-structure-du-dépôt)
4. [Prérequis par équipe](#4-prérequis-par-équipe)
5. [Démarrage rapide](#5-démarrage-rapide)
6. [Équipe Backend](#6-équipe-backend)
7. [Équipe Frontend Web](#7-équipe-frontend-web)
8. [Équipe Frontend Mobile](#8-équipe-frontend-mobile)
9. [Contrat API — règles de collaboration](#9-contrat-api--règles-de-collaboration)
10. [Authentification JWT — comment ça marche](#10-authentification-jwt--comment-ça-marche)
11. [WebSocket — temps réel](#11-websocket--temps-réel)
12. [Variables d'environnement](#12-variables-denvironnement)
13. [Workflow Git](#13-workflow-git)

---

## 1. Vue d'ensemble

SmartAttend automatise la prise de présence des étudiants via **reconnaissance faciale**.
Un capteur (téléphone fixé en salle) scanne les visages à l'entrée. Le backend identifie chaque
étudiant et notifie l'enseignant en temps réel. Les étudiants consultent leur historique sur
l'application mobile.

**Le projet est découpé en trois applications indépendantes qui communiquent toutes
via le même backend API REST :**

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   App Web       │     │   App Mobile    │     │   App Capteur   │
│   React 18      │     │  React Native   │     │  React Native   │
│  (Enseignant /  │     │   (Étudiant)    │     │  (téléphone en  │
│    Admin)       │     │                 │     │      salle)     │
└────────┬────────┘     └────────┬────────┘     └────────┬────────┘
         │                       │                        │
         └───────────────────────┼────────────────────────┘
                                 │  HTTPS / REST + WebSocket
                    ┌────────────▼────────────┐
                    │     Nginx (Gateway)      │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │   Backend Spring Boot    │
                    │   Java 21 — Port 8080    │
                    └──────┬─────────┬─────────┘
                           │         │
              ┌────────────▼──┐  ┌───▼──────────────┐
              │  AI Service   │  │   PostgreSQL 16   │
              │ Python/FastAPI │  │   Redis 7         │
              │  Port 8001    │  │   MinIO           │
              └───────────────┘  └──────────────────┘
```

> **Règle fondamentale :** le service IA (`ai-service`) n'est **jamais** appelé directement
> par les frontends. Il est uniquement accessible depuis le backend via le réseau interne Docker.

---

## 2. Architecture

### Séparation des responsabilités

| Équipe | Périmètre | Technologie |
|--------|-----------|-------------|
| **Backend** | API REST, WebSocket, logique métier, IA, BDD | Java 21 + Spring Boot 3.3 |
| **Frontend Web** | Interface enseignant et administrateur | React 18 + TypeScript + Vite |
| **Frontend Mobile** | Application étudiant (historique, alertes) | React Native + Expo |

### Principe clé — API First

> Le backend **définit et documente** chaque endpoint dans Swagger **avant** que l'équipe
> frontend ne commence à l'intégrer. Aucun frontend ne fait d'hypothèse sur la structure
> des réponses — tout est dans le contrat OpenAPI.

Swagger UI disponible sur : `http://localhost:8080/swagger-ui.html` (mode dev uniquement)

### Stack complète

| Composant | Technologie | Port local |
|-----------|-------------|------------|
| Backend API | Java 21 + Spring Boot 3.3 | `8080` |
| Service IA | Python 3.11 + FastAPI + InsightFace | `8001` (interne) |
| App Web | React 18 + Vite | `3000` |
| App Mobile | React Native + Expo | Expo Go |
| PostgreSQL | v16 | `5432` |
| Redis | v7 | `6379` |
| MinIO (stockage embeddings) | S3-compatible | `9000` |
| Nginx (API Gateway) | — | `80` |

---

## 3. Structure du dépôt

```
smart_attend/
│
├── backend/                    ← API REST (équipe backend)
│   ├── pom.xml                 ← dépendances Maven
│   ├── Dockerfile
│   └── src/main/java/ma/fst/smartattend/
│       ├── domain/
│       │   ├── model/          ← entités JPA (User, Student, CourseSession…)
│       │   └── port/
│       │       ├── in/         ← interfaces des cas d'usage (à implémenter)
│       │       └── out/        ← interfaces repositories + port IA
│       ├── application/
│       │   ├── service/        ← logique métier (à implémenter)
│       │   └── dto/            ← objets de transfert request/response
│       └── infrastructure/
│           ├── web/rest/v1/    ← contrôleurs REST (à implémenter)
│           ├── persistence/    ← Spring Data repositories
│           ├── security/       ← JWT + RBAC
│           └── external/ai/    ← client HTTP vers ai-service
│
├── ai-service/                 ← Reconnaissance faciale (équipe backend)
│   ├── app/
│   │   ├── main.py
│   │   ├── api/v1/endpoints/   ← routes FastAPI
│   │   ├── services/           ← FaceRecognitionService, EmbeddingStore
│   │   └── schemas/            ← modèles Pydantic (request/response)
│   ├── requirements.txt
│   └── Dockerfile
│
├── web-app/                    ← Application web React (équipe frontend)
│   └── src/
│       ├── api/                ← appels HTTP vers le backend
│       │   ├── client.ts       ← axios configuré avec gestion JWT auto
│       │   ├── auth.ts
│       │   ├── sessions.ts
│       │   └── attendances.ts
│       ├── store/              ← état global (Zustand)
│       ├── types/index.ts      ← types TypeScript miroir du backend ⚠️
│       ├── utils/websocket.ts  ← connexion WebSocket STOMP
│       └── pages/
│           ├── auth/           ← connexion
│           ├── teacher/        ← dashboard, séance live, statistiques
│           └── admin/          ← gestion utilisateurs, configuration
│
├── mobile-app/                 ← Application mobile (équipe frontend)
│   └── src/
│       ├── api/                ← même logique que web-app/api/
│       ├── store/              ← état auth (Zustand)
│       ├── types/index.ts      ← types TypeScript ⚠️
│       ├── navigation/         ← React Navigation (stack + bottom tabs)
│       └── screens/student/    ← Dashboard, Historique, Profil…
│
├── docs/
│   └── adr/                    ← Architecture Decision Records
│
├── infra/
│   └── docker/nginx/           ← configuration Nginx
│
├── docker-compose.yml          ← lance TOUTE l'infrastructure en local
└── .env.example                ← variables d'environnement à copier
```

---

## 4. Prérequis par équipe

### Équipe Backend
- Java 21 ([Temurin](https://adoptium.net/))
- Maven 3.9+
- Docker + Docker Compose
- IntelliJ IDEA (recommandé) ou VS Code avec Extension Pack for Java

### Équipe Frontend Web
- Node.js 20+ ([téléchargement](https://nodejs.org/))
- npm 10+
- VS Code + extensions : ESLint, Prettier, Tailwind CSS IntelliSense

### Équipe Frontend Mobile
- Node.js 20+
- Application **Expo Go** installée sur votre téléphone ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779))
- Ou Android Studio / Xcode pour un émulateur

---

## 5. Démarrage rapide

### Étape 1 — Copier les variables d'environnement

```bash
cp .env.example .env
```

> Remplissez les valeurs dans `.env`. Les valeurs par défaut fonctionnent en local.

### Étape 2 — Lancer toute l'infrastructure

```bash
docker compose up -d postgres redis minio
```

Cette commande démarre uniquement les services de données (PostgreSQL, Redis, MinIO).
Chaque équipe démarre ensuite son propre service manuellement (voir sections ci-dessous).

### Vérification que tout tourne

```bash
docker compose ps
```

---

## 6. Équipe Backend

### Démarrer le backend en local

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

Le backend démarre sur `http://localhost:8080`.  
Swagger UI : `http://localhost:8080/swagger-ui.html`

### Démarrer le service IA

```bash
cd ai-service
python -m venv .venv
source .venv/bin/activate        # Windows : .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8001
```

### Structure des packages Java à respecter

```
domain/model/          ← entités JPA — pas de logique métier ici
domain/port/in/        ← interface UseCase (ex: CreateSessionUseCase)
domain/port/out/       ← interface Repository (ex: SessionRepository)
application/service/   ← implémentation des use cases
application/dto/       ← objets de transfert (jamais exposer les entités directement)
infrastructure/web/    ← @RestController uniquement, pas de logique
infrastructure/persistence/ ← Spring Data JPA
```

### Conventions de nommage des endpoints

Tous les endpoints suivent le format : `/api/v1/{ressource}`

```
GET    /api/v1/seances                    → liste des séances
GET    /api/v1/seances/{id}               → une séance
POST   /api/v1/seances                    → créer une séance
PUT    /api/v1/seances/{id}/open          → ouvrir une séance
PUT    /api/v1/seances/{id}/close         → clôturer une séance
GET    /api/v1/seances/{id}/presences     → présences d'une séance
```

### Format de réponse API — à respecter absolument

**Succès :**
```json
{
  "id": "uuid",
  "nom": "Analyse Numérique",
  ...
}
```

**Erreur :**
```json
{
  "timestamp": "2026-04-27T10:30:00Z",
  "status": 404,
  "error": "Not Found",
  "message": "Séance introuvable : uuid-xxx",
  "path": "/api/v1/seances/uuid-xxx"
}
```

**Liste paginée :**
```json
{
  "content": [...],
  "totalElements": 42,
  "totalPages": 5,
  "size": 10,
  "number": 0
}
```

### Migrations base de données

Les migrations Flyway se trouvent dans :
```
backend/src/main/resources/db/migration/
  V1__init_schema.sql    ← schéma initial (déjà créé)
  V2__xxx.sql            ← prochaines migrations (nommer clairement)
```

> **Ne jamais modifier** un fichier de migration existant une fois committé.
> Toujours créer un nouveau fichier `V{n+1}__description.sql`.

### Tests

```bash
# Lancer tous les tests
./mvnw test

# Tests d'intégration uniquement (nécessite Docker)
./mvnw test -Dtest="*IT"
```

---

## 7. Équipe Frontend Web

### Démarrer l'application web

```bash
cd web-app
npm install
cp .env.example .env     # VITE_API_BASE_URL=http://localhost:8080
npm run dev
```

L'app démarre sur `http://localhost:3000`.  
Le proxy Vite redirige `/api/*` vers le backend — **pas de problème CORS en développement**.

### Architecture frontend à respecter

```
src/
├── api/           ← UNIQUEMENT les appels HTTP. Pas de logique métier ici.
├── store/         ← état global (auth uniquement pour l'instant)
├── types/         ← types TypeScript. Doit rester synchronisé avec le backend.
├── utils/         ← fonctions utilitaires pures
├── components/    ← composants réutilisables (sans appel API direct)
│   ├── common/    ← boutons, badges, tableaux génériques
│   └── layout/    ← AppLayout, Sidebar
└── pages/         ← pages complètes (peuvent utiliser les hooks API)
```

### Comment appeler le backend

**Ne jamais utiliser `fetch` directement.** Toujours passer par `apiClient` :

```typescript
// ✅ Correct
import { apiClient } from '@/api/client'

const sessions = await apiClient.get('/seances').then(r => r.data)

// ✅ Encore mieux — ajouter la fonction dans src/api/sessions.ts
export const sessionsApi = {
  list: () => apiClient.get<Page<CourseSession>>('/seances').then(r => r.data),
}

// ❌ Jamais
const sessions = await fetch('http://localhost:8080/api/v1/seances')
```

`apiClient` gère automatiquement :
- L'ajout du token JWT dans chaque requête
- Le refresh automatique du token si expiré (sans déconnecter l'utilisateur)
- La redirection vers `/login` si le refresh échoue

### Récupérer des données avec React Query

```typescript
import { useQuery } from '@tanstack/react-query'
import { sessionsApi } from '@/api/sessions'

function MonComposant() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['sessions'],           // clé de cache unique
    queryFn: sessionsApi.list,        // fonction qui appelle l'API
  })

  if (isLoading) return <p>Chargement...</p>
  if (error) return <p>Erreur</p>

  return <div>{data?.content.map(s => <p key={s.id}>{s.module.nom}</p>)}</div>
}
```

### Modifier des données (mutation)

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query'

function MonComposant() {
  const queryClient = useQueryClient()

  const { mutate: closeSession } = useMutation({
    mutationFn: (id: string) => sessionsApi.close(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] }) // rafraîchit la liste
    },
  })

  return <button onClick={() => closeSession('uuid-xxx')}>Clôturer</button>
}
```

### Types TypeScript — règle importante

Le fichier `src/types/index.ts` est le **miroir TypeScript du backend**.  
Quand le backend modifie un modèle, ce fichier doit être mis à jour en conséquence.

```typescript
// src/types/index.ts — exemple
export interface CourseSession {
  id: string
  module: AcademicModule
  dateDebut: string    // ← toujours string ISO 8601 depuis l'API
  statut: SessionStatus
}
```

### Pages et routing

| Route | Rôle | Accessible par |
|-------|------|----------------|
| `/login` | Connexion | Tous |
| `/dashboard` | Séances du jour | ENSEIGNANT, ADMIN |
| `/seances/:id/live` | Vue temps réel WebSocket | ENSEIGNANT, ADMIN |
| `/modules/:id/stats` | Statistiques du module | ENSEIGNANT, ADMIN |
| `/admin` | Vue globale | ADMIN |
| `/admin/users` | Gestion utilisateurs | ADMIN |

---

## 8. Équipe Frontend Mobile

### Démarrer l'application mobile

```bash
cd mobile-app
npm install
cp .env.example .env
npx expo start
```

Un QR code s'affiche. Scannez-le avec l'application **Expo Go** sur votre téléphone.

> ⚠️ Dans `.env`, mettez l'**IP locale de votre machine** (pas `localhost`) :
> ```
> EXPO_PUBLIC_API_BASE_URL=http://192.168.1.XXX:8080
> ```
> Votre téléphone et votre ordinateur doivent être sur le **même réseau WiFi**.

### Architecture mobile à respecter

La structure est identique à celle du web-app :

```
src/
├── api/            ← appels HTTP (même logique que web-app)
├── store/          ← Zustand (auth)
├── types/          ← même types que le web (à garder synchronisés)
├── utils/
│   └── storage.ts  ← JWT stocké dans SecureStore (chiffré sur le device)
├── navigation/     ← React Navigation
└── screens/student/
    ├── DashboardScreen.tsx
    ├── HistoryScreen.tsx
    ├── ModuleDetailScreen.tsx
    ├── NotificationsScreen.tsx
    └── ProfileScreen.tsx
```

### Spécificités mobile

**Stockage sécurisé des tokens :**  
Les tokens JWT ne sont pas dans `AsyncStorage` (non chiffré).  
Ils sont dans `expo-secure-store` via `src/utils/storage.ts`.

```typescript
// ✅ Correct — utiliser storage.ts
import { storage } from '@/utils/storage'
await storage.saveTokens(tokens)
const token = await storage.getAccessToken()

// ❌ Jamais directement
import AsyncStorage from '@react-native-async-storage/async-storage'
```

**Navigation typée :**  
Toujours utiliser les types définis dans `src/navigation/index.tsx` :

```typescript
import type { AppStackParams } from '@/navigation'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

type Nav = NativeStackNavigationProp<AppStackParams>

function MonEcran() {
  const navigation = useNavigation<Nav>()
  navigation.navigate('ModuleDetail', { moduleId: 'xxx', moduleNom: 'Algo' })
}
```

### Périmètre de l'app mobile

L'app mobile est **uniquement pour les étudiants** (rôle `ETUDIANT`).  
Elle ne gère pas la reconnaissance faciale — c'est l'app capteur (à développer séparément).

| Écran | Description |
|-------|-------------|
| Dashboard | Taux global, alertes actives, liste des modules |
| Historique | Toutes les présences chronologiques |
| Détail module | Taux par module, séance par séance |
| Notifications | Alertes de dépassement du seuil |
| Profil | Infos personnelles, statut biométrique, déconnexion |

---

## 9. Contrat API — règles de collaboration

### Règle n°1 — Swagger avant le code

Le backend documente chaque nouvel endpoint dans Swagger **avant** de l'implémenter.  
L'équipe frontend peut commencer à préparer l'intégration à partir de la documentation.

### Règle n°2 — Jamais de breaking change silencieux

Si le backend modifie la structure d'une réponse existante, il **prévient** l'équipe frontend
et met à jour Swagger en même temps. Exemple de ce qui est un breaking change :

```
❌ Renommer "dateDebut" en "startDate"
❌ Supprimer un champ utilisé par le frontend
❌ Changer le type d'un champ (string → object)
✅ Ajouter un nouveau champ optionnel → pas un breaking change
```

### Règle n°3 — Dates au format ISO 8601

Toutes les dates sont échangées en UTC au format ISO 8601 :

```
"2026-04-27T10:30:00Z"   ✅
"27/04/2026 10:30"        ❌
```

Le frontend est responsable de l'affichage dans le fuseau horaire local.

### Règle n°4 — IDs en UUID

Tous les identifiants sont des UUID en format string :

```
"id": "550e8400-e29b-41d4-a716-446655440000"
```

### Endpoints disponibles (résumé)

| Méthode | Endpoint | Description | Rôle requis |
|---------|----------|-------------|-------------|
| POST | `/api/v1/auth/login` | Connexion | — |
| POST | `/api/v1/auth/refresh` | Refresh token | — |
| POST | `/api/v1/auth/logout` | Déconnexion | Authentifié |
| GET | `/api/v1/seances` | Liste des séances | ENSEIGNANT, ADMIN |
| POST | `/api/v1/seances` | Créer une séance | ENSEIGNANT |
| PUT | `/api/v1/seances/{id}/open` | Ouvrir une séance | ENSEIGNANT |
| PUT | `/api/v1/seances/{id}/close` | Clôturer une séance | ENSEIGNANT |
| GET | `/api/v1/seances/{id}/presences` | Présences d'une séance | ENSEIGNANT |
| GET | `/api/v1/seances/{id}/export` | Export PDF/Excel | ENSEIGNANT |
| POST | `/api/v1/recognition` | Scan facial (capteur) | CAPTEUR |
| POST | `/api/v1/enrollment` | Enrôlement biométrique | ADMIN, ETUDIANT |
| GET | `/api/v1/etudiants/{id}/historique` | Historique étudiant | ETUDIANT, ADMIN |
| GET | `/api/v1/modules/{id}/stats` | Stats module | ENSEIGNANT, ADMIN |
| DELETE | `/api/v1/etudiants/{id}/biometrie` | Suppression RGPD | ADMIN, ETUDIANT |
| WS | `/ws/seances/{id}` | Flux temps réel | ENSEIGNANT |

---

## 10. Authentification JWT — comment ça marche

SmartAttend utilise deux tokens JWT :

```
Access Token  → durée de vie : 15 minutes
Refresh Token → durée de vie : 7 jours
```

### Flux de connexion

```
1. POST /api/v1/auth/login  { email, password }
   ← { tokens: { accessToken, refreshToken }, user: { id, nom, role... } }

2. Stocker les tokens :
   - Web    : localStorage via Zustand persist
   - Mobile : expo-secure-store (chiffré)

3. Chaque requête API :
   Authorization: Bearer <accessToken>

4. Si le backend répond 401 (token expiré) :
   → POST /api/v1/auth/refresh  { refreshToken }
   ← { tokens: { accessToken, refreshToken } }  ← nouveau token
   → Relancer la requête originale automatiquement

5. Si le refresh échoue :
   → Déconnexion et redirection vers /login
```

> **Bonne nouvelle :** tout ce mécanisme est déjà implémenté dans `src/api/client.ts`
> pour les deux frontends. Vous n'avez rien à gérer manuellement.

### Rôles et accès

| Rôle | Application | Accès |
|------|-------------|-------|
| `ETUDIANT` | Mobile | Historique personnel uniquement |
| `ENSEIGNANT` | Web | Ses séances, ses modules |
| `ADMIN` | Web | Tout |
| `CAPTEUR` | App capteur | Endpoint recognition uniquement |

---

## 11. WebSocket — temps réel

Le backend pousse les mises à jour en temps réel via **WebSocket (protocole STOMP)**.  
C'est utilisé pour la vue "Séance Live" de l'enseignant.

### Comment s'abonner (web-app)

```typescript
import { subscribeToSession } from '@/utils/websocket'

// Dans un useEffect
const sub = subscribeToSession(seanceId, (event) => {
  if (event.type === 'PRESENCE_ADDED') {
    // Ajouter la présence à la liste locale
  }
  if (event.type === 'SESSION_CLOSED') {
    // Rafraîchir les données
  }
})

// Nettoyage
return () => sub?.unsubscribe()
```

### Format des événements WebSocket

```json
{
  "type": "PRESENCE_ADDED",
  "seanceId": "uuid-de-la-seance",
  "attendance": {
    "id": "uuid",
    "etudiant": { "id": "...", "nom": "Benali", "prenom": "Ali" },
    "statut": "PRESENT",
    "methode": "FACIAL_RECOGNITION",
    "confianceScore": 0.91,
    "timestamp": "2026-04-27T10:32:15Z"
  }
}
```

Types d'événements possibles :

| Type | Déclencheur |
|------|-------------|
| `PRESENCE_ADDED` | Nouvelle présence enregistrée (scan ou manuel) |
| `PRESENCE_UPDATED` | Statut d'une présence modifié par l'enseignant |
| `SESSION_CLOSED` | L'enseignant clôture la séance |

---

## 12. Variables d'environnement

### Fichier racine `.env` (partagé, pour Docker Compose)

```env
# Copier .env.example → .env et compléter
POSTGRES_DB=smartattend
POSTGRES_USER=smartattend
POSTGRES_PASSWORD=changeme_en_local
REDIS_PASSWORD=changeme_en_local
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=changeme_en_local
JWT_SECRET=une-chaine-aleatoire-de-256-bits-minimum
AI_SERVICE_URL=http://ai-service:8001
RECOGNITION_THRESHOLD=0.85
EMBEDDING_AES_KEY=une-cle-hex-de-32-octets
```

### `web-app/.env`

```env
VITE_API_BASE_URL=http://localhost:8080
VITE_WS_URL=http://localhost:8080/ws
```

### `mobile-app/.env`

```env
# Utiliser l'IP LAN de la machine qui fait tourner le backend
# (pas localhost — le téléphone ne peut pas y accéder)
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.XXX:8080
```

> Pour trouver votre IP locale : `ip a` (Linux/Mac) ou `ipconfig` (Windows)

---

## 13. Workflow Git

### Branches

```
main          ← production uniquement — push interdit directement
develop       ← branche d'intégration — PR obligatoire
feature/*     ← nouvelles fonctionnalités
fix/*         ← corrections de bugs
```

### Convention de commits

```
feat: ajout endpoint GET /seances/{id}/presences
fix: correction calcul taux absence module
chore: mise à jour dépendances Maven
docs: mise à jour README section WebSocket
test: ajout tests intégration AttendanceService
```

### Processus de contribution

```bash
# 1. Créer une branche depuis develop
git checkout develop
git pull
git checkout -b feature/ma-feature

# 2. Coder, committer
git add src/...
git commit -m "feat: description claire de ce qui a été fait"

# 3. Pousser et ouvrir une Pull Request vers develop
git push origin feature/ma-feature
```

> Minimum **1 review** d'un autre membre de l'équipe avant de merger.

### Communication inter-équipes

Quand une équipe a besoin d'un nouvel endpoint backend :

1. L'équipe frontend **ouvre une issue** décrivant le besoin (données attendues, format)
2. L'équipe backend **implémente et documente** dans Swagger
3. L'équipe frontend **intègre** à partir de la doc Swagger

---

## Pour aller plus loin

- Cahier des charges complet : `cahier_des_charges.tex`
- Décisions d'architecture : `docs/adr/`
- Swagger UI (backend démarré) : `http://localhost:8080/swagger-ui.html`
- MinIO Console (objets/embeddings) : `http://localhost:9001`

---

*Document non final — à compléter au fur et à mesure du développement.*
