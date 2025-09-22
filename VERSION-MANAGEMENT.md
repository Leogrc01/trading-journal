# 🔄 Gestion des Versions - Trading Journal App

## 📋 Workflows de Mise à Jour

### 🚀 **Workflow Rapide (Développement)**

Pour tester rapidement des modifications frontend :

```bash
# 1. Modifiez votre frontend
vim /Users/0kleoo/trading-journal/simple-frontend/complete-trading-app.html

# 2. Synchronisation rapide
./dev-sync.sh

# 3. Test en développement
npm start

# 4. Dans l'app Electron ouverte, rechargez avec Cmd+R
```

### 🔨 **Workflow Complet (Production)**

Pour une mise à jour complète avec rebuild :

```bash
# Script automatique avec choix de plateforme
./update-app.sh

# Ou manuellement :
# 1. Sync frontend
cp /Users/0kleoo/trading-journal/simple-frontend/complete-trading-app.html src/index.html

# 2. Sync backend
cp -r /Users/0kleoo/trading-journal/backend/* backend/

# 3. Rebuild
npm run build:mac  # ou build:win ou build:all
```

---

## 🎯 Types de Modifications

### **Frontend Only (Interface utilisateur)**
- Modifications CSS/styling
- Ajout de fonctionnalités JavaScript
- Changements de layout
- **Action** : `./dev-sync.sh` puis `npm start` pour test

### **Backend Only (Serveur/API)**
- Nouvelles routes API
- Modifications base de données
- Logique métier
- **Action** : Sync backend + rebuild complet

### **Full Stack (Frontend + Backend)**
- Nouvelles fonctionnalités complètes
- Changements d'architecture
- **Action** : `./update-app.sh` avec rebuild complet

---

## 📦 Gestion des Versions

### **Version Numbers**

Mettez à jour la version dans `package.json` :

```bash
# Version patch (1.0.0 → 1.0.1) - Corrections de bugs
npm version patch

# Version minor (1.0.0 → 1.1.0) - Nouvelles fonctionnalités
npm version minor

# Version major (1.0.0 → 2.0.0) - Breaking changes
npm version major
```

### **Releases**

```bash
# 1. Mise à jour du code
./update-app.sh

# 2. Tag git (optionnel)
git tag v1.1.0
git push origin v1.1.0

# 3. Archive les anciennes versions
mkdir -p releases/v1.0.0
mv dist/*.dmg dist/*.exe releases/v1.0.0/

# 4. Build nouvelle version
npm run build:all
```

---

## 🧪 Testing Workflow

### **Développement Continu**

```bash
# Terminal 1: Mode développement (auto-reload)
npm start

# Terminal 2: Modifications en continu
while true; do
    ./dev-sync.sh
    sleep 2
done

# Dans l'app: Cmd+R pour recharger après chaque modif
```

### **Test Production**

```bash
# 1. Build test
npm run build:mac

# 2. Test la version buildée
open "dist/mac/Trading Journal.app"

# 3. Si OK, distribution
cp "dist/Trading Journal-1.0.0-arm64.dmg" ~/Desktop/
```

---

## 📁 Structure de Développement

```
/Users/0kleoo/trading-journal/
├── simple-frontend/              # 🖥️ SOURCE Frontend
│   └── complete-trading-app.html # → Modifiez ICI
├── backend/                      # 🗄️ SOURCE Backend  
│   ├── src/                      # → Modifiez ICI
│   └── package.json
└── trading-journal-app/          # 📱 APP ELECTRON
    ├── src/index.html            # ← Copié automatiquement
    ├── backend/                  # ← Copié automatiquement
    ├── dev-sync.sh              # ⚡ Sync rapide
    ├── update-app.sh             # 🔄 Update complet
    └── dist/                     # 📦 Apps finales
```

---

## 🚨 Points d'Attention

### **Modifications Backend**
- Toujours tester que le serveur démarre : `cd backend && npm start`
- Vérifier les dépendances : `npm install` dans backend/
- Les modifications SQL nécessitent souvent un reset de DB

### **Cache Electron**
```bash
# Si l'app ne se met pas à jour correctement
rm -rf ~/Library/Caches/trading-journal-app
rm -rf ~/Library/Application\ Support/Trading\ Journal/
```

### **Node Modules**
```bash
# Si problèmes de dépendances
rm -rf node_modules backend/node_modules
npm install
cd backend && npm install
```

---

## ⚡ Commandes Rapides

```bash
# Sync + test rapide
./dev-sync.sh && npm start

# Update production Mac
./update-app.sh  # Choisir option 1

# Update production complète
./update-app.sh  # Choisir option 3

# Test app buildée
open "dist/mac/Trading Journal.app"

# Reset complet
rm -rf dist node_modules backend/node_modules
npm install && cd backend && npm install && cd ..
npm run build:mac
```

---

## 🎯 Bonnes Pratiques

1. **Testez toujours** en mode dev avant de builder
2. **Versionez** vos modifications importantes  
3. **Gardez les builds** de versions stables
4. **Documentez** les changements majeurs
5. **Testez sur plusieurs comptes** (demo, test, nouveau)

**Workflow recommandé** : Modifiez → `dev-sync.sh` → Test → `update-app.sh` → Distribution 🎉