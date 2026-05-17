#!/bin/bash

# Script de test end-to-end pour l'intégration IA Service + Backend
# Utilise curl pour tester les endpoints

set -e

# Configuration
BACKEND_URL="http://localhost:8080"
IA_SERVICE_URL="http://localhost:8000"
STUDENT_ID="a1b2c3d4-e5f6-4789-ab12-cd34ef567890"
SESSION_ID="b2c3d4e5-f6a7-489a-bc34-def567890abc"
AUTH_TOKEN="your-jwt-token-here"

# Couleurs
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "=================================="
echo "SmartAttend Integration Test Suite"
echo "=================================="

# Test 1: Vérifier la santé du service IA
echo -e "\n${YELLOW}[1/6] Testing AI Service Health...${NC}"
curl -s -X GET "${IA_SERVICE_URL}/health" \
  -H "Content-Type: application/json" \
  | jq . && echo -e "${GREEN}✓ AI Service is healthy${NC}" || echo -e "${RED}✗ AI Service health check failed${NC}"

# Test 2: Vérifier la santé du backend
echo -e "\n${YELLOW}[2/6] Testing Backend Health...${NC}"
curl -s -X GET "${BACKEND_URL}/api/v1/health" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${AUTH_TOKEN}" \
  | jq . && echo -e "${GREEN}✓ Backend is healthy${NC}" || echo -e "${RED}✗ Backend health check failed${NC}"

# Test 3: Enrôler un étudiant (enrollment avec photos)
# NOTE: Remplacez les chemins des photos réelles
echo -e "\n${YELLOW}[3/6] Enrolling Student...${NC}"
echo "Upload photos to: ${BACKEND_URL}/api/v1/enrollment/student/${STUDENT_ID}"
echo "Command:"
echo "curl -X POST ${BACKEND_URL}/api/v1/enrollment/student/${STUDENT_ID} \\"
echo "  -F \"photos=@photo1.jpg\" \\"
echo "  -F \"photos=@photo2.jpg\" \\"
echo "  -F \"photos=@photo3.jpg\" \\"
echo "  -H \"Authorization: Bearer ${AUTH_TOKEN}\""

# Test 4: Créer une session de cours (si elle n'existe pas)
echo -e "\n${YELLOW}[4/6] Creating Course Session...${NC}"
curl -s -X POST "${BACKEND_URL}/api/v1/sessions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${AUTH_TOKEN}" \
  -d '{
    "courseId": "c3d4e5f6-a7b8-49ab-cde5-f6789012345a",
    "dateDebut": "2024-01-15T09:00:00Z",
    "dateFin": "2024-01-15T10:30:00Z"
  }' | jq . && echo -e "${GREEN}✓ Session created${NC}" || echo -e "${RED}✗ Session creation failed${NC}"

# Test 5: Tester la reconnaissance faciale (utiliser une vraie image)
echo -e "\n${YELLOW}[5/6] Testing Face Recognition...${NC}"

# Convertir une image en base64 (si vous avez une image test)
# IMAGE_B64=$(base64 -w 0 test_photo.jpg)
# 
# curl -s -X POST "${BACKEND_URL}/api/v1/attendance" \
#   -H "Content-Type: application/json" \
#   -H "Authorization: Bearer ${AUTH_TOKEN}" \
#   -d "{
#     \"sessionId\": \"${SESSION_ID}\",
#     \"imageBase64\": \"${IMAGE_B64}\"
#   }" | jq .

echo "To test recognition, use:"
echo "IMAGE_B64=\$(base64 -w 0 your_photo.jpg)"
echo "curl -X POST ${BACKEND_URL}/api/v1/attendance \\"
echo "  -H \"Content-Type: application/json\" \\"
echo "  -H \"Authorization: Bearer \${AUTH_TOKEN}\" \\"
echo "  -d \"{ \\\"sessionId\\\": \\\"${SESSION_ID}\\\", \\\"imageBase64\\\": \\\"\${IMAGE_B64}\\\" }\""

# Test 6: Vérifier les présences enregistrées
echo -e "\n${YELLOW}[6/6] Fetching Attendance Records...${NC}"
curl -s -X GET "${BACKEND_URL}/api/v1/sessions/${SESSION_ID}/attendance" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${AUTH_TOKEN}" \
  | jq . && echo -e "${GREEN}✓ Attendance records retrieved${NC}" || echo -e "${RED}✗ Failed to retrieve attendance${NC}"

echo -e "\n${GREEN}=================================="
echo "Test Suite Completed!"
echo "==================================${NC}"

echo -e "\n${YELLOW}Configuration Summary:${NC}"
echo "Backend: ${BACKEND_URL}"
echo "IA Service: ${IA_SERVICE_URL}"
echo "Student ID: ${STUDENT_ID}"
echo "Session ID: ${SESSION_ID}"
