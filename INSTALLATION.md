# 🚀 Installation & Démarrage - Trading Journal

## 📱 Applications Disponibles

### Mac (votre plateforme)
- **`Trading Journal-1.0.0.dmg`** - Mac Intel (x64)
- **`Trading Journal-1.0.0-arm64.dmg`** - Mac Apple Silicon (M1/M2/M3)

### Windows  
- **`Trading Journal Setup 1.0.0.exe`** - Installateur Windows (32-bit & 64-bit)

---

## 🔧 Installation Mac

### 1. Choisir la bonne version
- **Mac avec processeur Intel** → `Trading Journal-1.0.0.dmg`
- **Mac avec processeur Apple Silicon (M1/M2/M3)** → `Trading Journal-1.0.0-arm64.dmg`

### 2. Installation
```bash
# Double-cliquez sur le fichier .dmg
# Faites glisser "Trading Journal" vers Applications
# Fermez le DMG
```

### 3. Premier démarrage
```bash
# Option 1: Depuis Applications
open "/Applications/Trading Journal.app"

# Option 2: Depuis Finder
# Applications → Trading Journal (double-clic)
```

### 4. Gestion de la sécurité macOS
Si macOS bloque l'application :
1. **Préférences Système** → **Sécurité et Confidentialité** 
2. Onglet **Général**
3. Cliquez **"Ouvrir quand même"** à côté du message d'avertissement
4. Confirmez en cliquant **"Ouvrir"**

---

## 🚀 Premier Démarrage

### Séquence de démarrage
1. **L'application démarre** (icône dans le dock)
2. **Backend se lance automatiquement** (serveur Node.js sur port 3001)
3. **Interface web s'ouvre** dans la fenêtre Electron
4. **Page de connexion** apparaît après ~3 secondes

### Comptes de test disponibles
- **Demo Account** : `demo@trader.com` / `demo123`
- **Test Account** : `test@example.com` / `test123`

---

## ⚙️ Configuration Initiale

### Étape 1: Connexion
- Utilisez un compte de démonstration **OU**
- Créez un nouveau compte (lien "Create one here")

### Étape 2: Paramètres du compte
```
1. Cliquez sur votre avatar (coin supérieur droit)
2. Account Settings
3. Trading Settings:
   - Account Capital: 10000 (pour $10,000)
   - Currency: USD
4. Cliquez "Update Settings"
```

### Étape 3: Premier trade
```
1. Add Trade
2. Risk Percentage: 0.5 (pour 0.5% de risque)
3. Symbol: EURUSD
4. Entry Price: 1.0850
5. Stop Loss: 1.0800 (calcule automatiquement la taille)
6. Add Trade
```

---

## 🔍 Vérification du Fonctionnement

### L'application fonctionne si vous voyez :
- ✅ **Fenêtre Electron** avec interface moderne
- ✅ **Capital actuel** affiché (coin supérieur droit du dashboard)  
- ✅ **Calendrier** avec navigation mensuelle
- ✅ **Métriques** (Net P&L, Win Rate, etc.)

### En cas de problème :
1. **Fermez l'application** (Cmd+Q)
2. **Attendez 5 secondes** (arrêt du backend)
3. **Relancez l'application**
4. Si problème persiste : **View** → **Toggle Developer Tools** pour voir les erreurs

---

## 🛠️ Dépannage

### "Failed to start backend server"
```bash
# Vérifiez que Node.js est installé
node --version
npm --version

# Si pas installé, téléchargez depuis nodejs.org
```

### Port 3001 déjà utilisé
```bash
# Trouvez le processus utilisant le port 3001
lsof -i :3001

# Tuez le processus si nécessaire
kill -9 [PID]
```

### Réinitialisation complète
```bash
# Dans l'application :
# Account Settings → Danger Zone → Reset All Data

# Ou supprimez le dossier de données :
rm -rf ~/Library/Application\ Support/Trading\ Journal/
```

---

## ✅ L'Application est Prête !

Une fois installée et configurée, vous avez :
- **Journal de trading** complet avec gestion des risques
- **Dashboard analytique** temps réel  
- **Calendrier P&L** interactif
- **Gestion des positions** en un clic
- **Données stockées localement** (SQLite)

**Démarrage quotidien** : Double-clic sur l'icône → Application prête en 3 secondes ! 🎉