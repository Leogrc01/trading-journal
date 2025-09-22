#!/bin/bash

echo "🔄 Mise à jour Trading Journal Desktop App..."

# Couleurs pour les messages
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Chemins des sources
FRONTEND_SOURCE="/Users/0kleoo/trading-journal/simple-frontend/complete-trading-app.html"
BACKEND_SOURCE="/Users/0kleoo/trading-journal/backend"
ELECTRON_DIR="/Users/0kleoo/trading-journal/trading-journal-app"

# Vérifier que nous sommes dans le bon dossier
if [ ! -f "main.js" ]; then
    echo -e "${RED}❌ Erreur: Exécutez ce script depuis le dossier trading-journal-app${NC}"
    exit 1
fi

echo -e "${BLUE}📂 Synchronisation des fichiers...${NC}"

# 1. Mettre à jour le frontend
if [ -f "$FRONTEND_SOURCE" ]; then
    echo -e "${YELLOW}→ Copie du frontend depuis simple-frontend/${NC}"
    cp "$FRONTEND_SOURCE" src/index.html
    echo -e "${GREEN}✅ Frontend mis à jour${NC}"
else
    echo -e "${RED}❌ Frontend source non trouvé: $FRONTEND_SOURCE${NC}"
fi

# 2. Mettre à jour le backend
if [ -d "$BACKEND_SOURCE" ]; then
    echo -e "${YELLOW}→ Synchronisation du backend...${NC}"
    
    # Sauvegarder node_modules pour éviter de les re-télécharger
    if [ -d "backend/node_modules" ]; then
        mv backend/node_modules backend_node_modules_backup
    fi
    
    # Copier le backend
    rm -rf backend
    cp -r "$BACKEND_SOURCE" backend/
    
    # Restaurer node_modules
    if [ -d "backend_node_modules_backup" ]; then
        mv backend_node_modules_backup backend/node_modules
    else
        echo -e "${YELLOW}→ Installation des dépendances backend...${NC}"
        cd backend && npm install && cd ..
    fi
    
    echo -e "${GREEN}✅ Backend mis à jour${NC}"
else
    echo -e "${RED}❌ Backend source non trouvé: $BACKEND_SOURCE${NC}"
fi

# 3. Demander quel build faire
echo -e "${BLUE}🔨 Quelle plateforme rebuilder ?${NC}"
echo "1) Mac seulement (rapide)"
echo "2) Windows seulement"
echo "3) Mac + Windows (plus long)"
echo "4) Aucun build (synchronisation seulement)"

read -p "Votre choix (1-4): " choice

case $choice in
    1)
        echo -e "${YELLOW}→ Construction pour Mac...${NC}"
        npm run build:mac
        echo -e "${GREEN}✅ App Mac mise à jour: dist/Trading Journal-1.0.0-arm64.dmg${NC}"
        ;;
    2)
        echo -e "${YELLOW}→ Construction pour Windows...${NC}"
        npm run build:win
        echo -e "${GREEN}✅ App Windows mise à jour: dist/Trading Journal Setup 1.0.0.exe${NC}"
        ;;
    3)
        echo -e "${YELLOW}→ Construction pour Mac + Windows...${NC}"
        npm run build:all
        echo -e "${GREEN}✅ Apps Mac et Windows mises à jour${NC}"
        ;;
    4)
        echo -e "${GREEN}✅ Synchronisation terminée (pas de build)${NC}"
        ;;
    *)
        echo -e "${RED}❌ Choix invalide${NC}"
        exit 1
        ;;
esac

# 4. Afficher le résumé
echo -e "\n${GREEN}🎉 Mise à jour terminée !${NC}"
echo -e "${BLUE}📱 Applications disponibles :${NC}"
ls -lh dist/*.dmg dist/*.exe 2>/dev/null | while read line; do
    echo -e "${YELLOW}  → $line${NC}"
done

echo -e "\n${BLUE}💡 Pour tester rapidement :${NC}"
echo -e "${YELLOW}  npm start${NC} (mode développement)"
echo -e "${YELLOW}  open 'dist/mac/Trading Journal.app'${NC} (app buildée)"

echo -e "\n${GREEN}✨ Prêt à utiliser !${NC}"