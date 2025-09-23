# 📊 Trading Journal - Electron Desktop App

A comprehensive trading journal application built with Electron to help traders track, analyze, and improve their trading performance with **flexible backend configuration**.

## 🌟 Latest Release - v1.4.0

**🌐 Backend Configuration Support** - Major update introducing flexible local and cloud backend options!

### 🎉 What's New in v1.4.0
- **🌐 Flexible Backend Configuration**: Choose between local embedded server or cloud backend
- **🔍 Real-time Connectivity Testing**: See backend status with ONLINE/OFFLINE indicators
- **✨ Auto-Detection**: Automatically finds the best available backend
- **☁️ Cloud Backend Support**: Pre-configured with Render.com backend + custom URL support
- **🔄 Hot-swapping**: Switch backends without restarting the app
- **⚙️ Enhanced Settings**: New backend configuration UI in account settings

## ✨ Core Features

### 📈 Trading Management
- **Trade Tracking**: Comprehensive entry/exit information with P&L calculations
- **Performance Analytics**: Real-time metrics, win rate, and performance tracking
- **Visual Dashboard**: Interactive charts and calendar view of trading activity
- **Risk Management**: Position sizing and risk percentage tracking
- **Strategy Organization**: Categorize trades by different trading strategies
- **Multi-Account Support**: Manage multiple trading accounts separately

### 📷 Advanced Documentation
- **Screenshot Attachments**: Attach chart screenshots and analysis images
- **Trade Journal**: Detailed notes and analysis for each trade
- **Visual Trade History**: Thumbnail previews and organized file management
- **Comment System**: Rich text comments for trade analysis

### 🌐 Flexible Backend Options (NEW!)
- **🏠 Local Backend**: Embedded server running on your device (offline capable)
- **☁️ Cloud Backend**: Connect to Render.com, Heroku, or custom backends
- **🔄 Auto-Fallback**: Seamless switching when backends become unavailable
- **⚙️ Easy Configuration**: Intuitive UI for backend management
- **🔍 Connectivity Testing**: Real-time backend status monitoring

## 📦 Installation

### Quick Install (Recommended)

1. Visit our [Releases](../../releases) page
2. Download the latest version for your platform:
   - **macOS Intel**: `Trading Journal-1.4.0.dmg`
   - **macOS Apple Silicon**: `Trading Journal-1.4.0-arm64.dmg`
   - **Windows**: `Trading Journal Setup 1.4.0.exe`
3. Install and enjoy the new backend configuration features!

### macOS Installation
1. Download the appropriate DMG for your Mac
2. Open the DMG file
3. Drag the app to your Applications folder
4. Launch from Applications
5. Configure your backend in Account Settings

### Windows Installation
1. Download `Trading Journal Setup 1.4.0.exe`
2. Run the installer
3. Follow the installation wizard
4. Launch from Start Menu or Desktop
5. The app will auto-detect the best backend

## 🛠 Development

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Setup
```bash
# Clone the repository
git clone https://github.com/YOUR-USERNAME/trading-journal-electron.git
cd trading-journal-electron

# Install dependencies
npm install

# Run in development mode
npm start

# Build for production
npm run build:mac    # macOS
npm run build:win    # Windows
npm run build:all    # Both platforms
```

## 🌐 Backend Configuration Guide (NEW!)

### 🚀 Quick Start
1. **Launch the app** - it will auto-detect the best backend
2. **Go to Account Settings** (⚙️ menu)
3. **Find "Backend Configuration"** section
4. **Choose your preference**:
   - **🏠 Local**: Offline, data on your device
   - **☁️ Cloud**: Online, data synced across devices

### 🔍 Backend Options

#### 🏠 Local Backend
- **Pros**: Works offline, fast, private
- **Cons**: No data sync between devices
- **Best for**: Single device, privacy-focused users

#### ☁️ Cloud Backend
- **Pros**: Data sync, accessible anywhere
- **Cons**: Requires internet connection
- **Best for**: Multi-device users, backup needs
- **Default URL**: `https://trading-journal-api-9vt9.onrender.com`

### ⚙️ Configuration Options
- **✨ Auto-Detect**: Let the app choose the best backend
- **🔍 Test Connections**: Check backend availability
- **🔄 Hot-swapping**: Switch without restarting
- **💾 Custom URLs**: Use your own backend server

## 💾 Data Storage

### Local Backend
Data stored locally in JSON files:
- **Users**: `data/users.json` - User accounts and authentication
- **Trades**: `data/trades.json` - All trading data and history
- **Attachments**: `data/attachments.json` - Screenshot and file metadata

### Cloud Backend
Data stored in PostgreSQL database:
- **Secure**: JWT authentication with encrypted passwords
- **Reliable**: Hosted on Render.com with automatic backups
- **Scalable**: Handles multiple users and large datasets

## 🎮 Demo Account

For testing purposes:
- **Email**: demo@trader.com
- **Password**: demo123

## 🔐 Security & Privacy

- **Local-First**: All data stored locally on your device
- **No Tracking**: No analytics or data collection
- **Offline-Ready**: Works completely offline
- **Open Source**: Full transparency of code and data handling

## 📄 License

MIT