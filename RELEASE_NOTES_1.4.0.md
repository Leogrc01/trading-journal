# Trading Journal v1.4.0 - Backend Configuration Support

🎉 **Nouvelle version majeure avec configuration backend flexible !**

## ✨ Nouvelles Fonctionnalités

### 🌐 Configuration Backend Flexible
- **Choix du backend** : Basculez facilement entre le backend local (embeddé) et votre backend cloud
- **Interface intuitive** : Configuration directement dans les paramètres du compte
- **Sauvegarde automatique** : Vos préférences sont conservées entre les sessions

### 🔍 Tests de Connectivité Intelligents
- **Vérification automatique** : Test de connectivité en temps réel des backends
- **Indicateurs visuels** : Statut ONLINE/OFFLINE/ERROR clairement affiché
- **Auto-détection** : L'app trouve automatiquement le meilleur backend disponible

### ⚙️ Gestion Avancée des Paramètres
- **URL cloud personnalisable** : Configurez votre propre URL backend (Render, Heroku, etc.)
- **Basculement à chaud** : Changez de backend sans redémarrer l'application
- **Configuration persistante** : Vos réglages sont conservés localement

## 🔧 Améliorations Techniques

### 📱 Interface Utilisateur
- Nouvelle section "Backend Configuration" dans les paramètres
- Sélection visuelle avec radio buttons stylisés
- Messages de feedback détaillés pour chaque action
- Interface responsive et accessible

### ⚡ Performance & Fiabilité
- ConfigManager pour la gestion centralisée des paramètres
- API_BASE dynamique qui s'adapte à la configuration
- Gestion d'erreurs robuste pour les connexions réseau
- Tests de connectivité asynchrones non-bloquants

## 🌟 Cas d'Usage

### 👥 Pour les Utilisateurs
1. **Backend local défaillant ?** → Basculez vers le cloud en 1 clic
2. **Données synchronisées ?** → Utilisez votre backend cloud personnel
3. **Offline ?** → L'app détecte et bascule automatiquement sur le local
4. **Configuration entreprise ?** → Pointez vers votre serveur interne

### 🔄 Scénarios de Basculement
- **Startup** : L'app teste et choisit le meilleur backend automatiquement
- **Panne locale** : Basculement transparent vers le cloud
- **Maintenance cloud** : Retour automatique sur le backend local
- **Configuration manuelle** : Contrôle total sur votre préférence

## 📖 Guide d'Utilisation

1. **Accéder aux paramètres** : Menu utilisateur → Account Settings
2. **Configuration Backend** : Section "🌐 Backend Configuration"
3. **Choisir le mode** : Cliquez sur Local ou Cloud backend
4. **URL cloud (optionnel)** : Saisissez votre URL Render/Heroku
5. **Sauvegarder** : Clic sur "💾 Save Configuration"
6. **Tester** : Bouton "🔍 Test Connections" pour vérifier
7. **Auto-détection** : "✨ Auto-Detect" pour le choix automatique

## 🔗 Backend Cloud par Défaut

L'app est pré-configurée avec le backend cloud officiel :
- **URL** : https://trading-journal-api-9vt9.onrender.com
- **Hébergement** : Render.com (gratuit)
- **Base de données** : PostgreSQL
- **Sécurité** : JWT + HTTPS

## ⬆️ Mise à Jour depuis v1.3.x

- ✅ **Données préservées** : Vos trades locaux sont conservés
- ✅ **Paramètres maintenus** : Configuration utilisateur intacte
- ✅ **Attachments conservés** : Screenshots et fichiers préservés
- ✅ **Compatibilité** : Fonctionne avec les données existantes

## 📋 Compatibilité

- **macOS** : 10.15+ (Intel & Apple Silicon)
- **Windows** : 10/11 (x64 & x86)
- **Backends supportés** : Node.js/Express, PostgreSQL, SQLite
- **Cloud providers** : Render.com, Heroku, DigitalOcean, AWS, etc.

## 🐛 Corrections de Bugs

- Amélioration de la stabilité du backend embeddé
- Correction des timeouts de connexion
- Meilleure gestion des erreurs réseau
- Optimisation des requêtes API

## 🚀 Prochaines Versions

- Synchronisation automatique entre backends
- Import/Export de données
- Sauvegarde cloud automatique
- Notifications de changement de backend
- Support multi-comptes cloud

---

**Installation** : Téléchargez le DMG approprié pour votre Mac
- Intel Mac : `Trading Journal-1.4.0.dmg`
- Apple Silicon : `Trading Journal-1.4.0-arm64.dmg`

**Support** : En cas de problème, l'auto-détection basculera automatiquement sur un backend fonctionnel.

*Développé avec ❤️ pour la communauté trading*