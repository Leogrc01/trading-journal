# 📊 Trading Journal - Electron Desktop App

A comprehensive trading journal application built with Electron to help traders track, analyze, and improve their trading performance.

## ✨ Features

### 📈 Core Trading Features
- **Trade Management**: Add, edit, and track all your trades
- **Performance Analytics**: Comprehensive P&L tracking and metrics
- **Trading Calendar**: Visual daily performance overview
- **Strategy Organization**: Categorize trades by trading strategies
- **Account Management**: Multiple account support

### 🔥 Advanced Features
- **Screenshot Attachments**: Upload and manage trading charts and analysis images
- **Trade Journaling**: Detailed comments and analysis for each trade
- **Data Persistence**: All data saved locally - never lose your trading history
- **Custom Icon**: Professional purple trading-themed application icon
- **Cross-Platform**: Available for macOS and Windows

## 🚀 Current Version: v1.3.2

### What's New in v1.3.2
- **Backend Stability**: Improved backend server reliability for packaged apps
- **Error Handling**: Better error messages and debugging information
- **Cloud Backend Ready**: Support for cloud-hosted backend APIs
- **Your Custom Icon**: Updated with your beautiful trading icon

## 📦 Installation

### macOS
1. Download `Trading Journal-1.3.2-arm64.dmg` (Apple Silicon) or `Trading Journal-1.3.2.dmg` (Intel)
2. Open the DMG file
3. Drag the app to your Applications folder
4. Launch from Applications

### Windows
1. Download `Trading Journal Setup 1.3.2.exe`
2. Run the installer
3. Follow the installation wizard
4. Launch from Start Menu or Desktop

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

## 💾 Data Storage

The app stores all data locally in JSON files:
- **Users**: `data/users.json` - User accounts and authentication
- **Trades**: `data/trades.json` - All trading data and history
- **Attachments**: `data/attachments.json` - Screenshot and file metadata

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