#!/bin/bash

# SmartAttend Integration Validation Script
# Vérifie que tous les fichiers modifiés sont en place

set -e

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "═══════════════════════════════════════════════════════════════════════"
echo "SmartAttend Integration Validation"
echo "═══════════════════════════════════════════════════════════════════════"
echo ""

PASSED=0
FAILED=0

check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
        ((PASSED++))
    else
        echo -e "${RED}✗ MISSING${NC} $1"
        ((FAILED++))
    fi
}

check_directory() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $1/"
        ((PASSED++))
    else
        echo -e "${RED}✗ MISSING${NC} $1/"
        ((FAILED++))
    fi
}

check_content() {
    if grep -q "$2" "$1" 2>/dev/null; then
        echo -e "${GREEN}✓${NC} $1 (contains: $2)"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} $1 (missing: $2)"
        ((FAILED++))
    fi
}

echo "─── Backend Files ───────────────────────────────────────────────────"
check_file "backend/src/main/resources/application.yml"
check_content "backend/src/main/resources/application.yml" "app.ai.service-url"
check_content "backend/src/main/resources/application.yml" "late-threshold-minutes"
check_file "backend/src/main/resources/db/migration/V3__add_embedding_storage.sql"

echo ""
echo "─── Service IA Files ────────────────────────────────────────────────"
check_file "smartattend-ai-service/requirements.txt"
check_content "smartattend-ai-service/requirements.txt" "psycopg2-binary"
check_file "smartattend-ai-service/app/config.py"
check_file "smartattend-ai-service/app/services/db_service.py"
check_content "smartattend-ai-service/app/services/db_service.py" "biometric_embeddings"
check_file "smartattend-ai-service/.env.example"
check_content "smartattend-ai-service/.env.example" "DATABASE_URL"

echo ""
echo "─── Infrastructure Files ────────────────────────────────────────────"
check_file "docker-compose.yml"
check_content "docker-compose.yml" "smartattend-ai-service"
check_content "docker-compose.yml" "AI_SERVICE_URL"
check_content "docker-compose.yml" "LATE_THRESHOLD_MINUTES"
check_file ".env.example"
check_content ".env.example" "RECOGNITION_THRESHOLD"

echo ""
echo "─── Documentation Files ────────────────────────────────────────────"
check_file "INTEGRATION_GUIDE.md"
check_file "QUICKSTART.md"
check_file "IMPLEMENTATION_COMPLETE.md"
check_file "integration-test.sh"

echo ""
echo "═══════════════════════════════════════════════════════════════════════"
echo ""
echo -e "Results: ${GREEN}$PASSED passed${NC}, ${RED}$FAILED failed${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ ALL CHECKS PASSED - Integration Complete!${NC}"
    echo ""
    echo "Next steps:"
    echo "  1. docker-compose up -d"
    echo "  2. curl http://localhost:8080/api/v1/health"
    echo "  3. curl http://localhost:8000/health"
    echo ""
    echo "See QUICKSTART.md for complete setup guide"
    exit 0
else
    echo -e "${RED}✗ SOME CHECKS FAILED - Review the output above${NC}"
    exit 1
fi
