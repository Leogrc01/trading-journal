#!/bin/bash

# Script de synchronisation rapide pour le développement
echo "⚡ Synchronisation rapide (développement)..."

# Synchroniser uniquement le frontend (plus rapide)
cp /Users/0kleoo/trading-journal/simple-frontend/complete-trading-app.html src/index.html

echo "✅ Frontend synchronisé"
echo "💡 Testez avec: npm start"
echo "🔄 Rechargez l'app avec Cmd+R si elle est déjà ouverte"