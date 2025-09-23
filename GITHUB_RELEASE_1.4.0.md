# 🌐 Trading Journal v1.4.0 - Backend Configuration Support

**Major release introducing flexible backend configuration and cloud connectivity!**

## 🎉 What's New

### ✨ Flexible Backend Configuration
- **🏠 Local Backend**: Embedded server running on your device
- **☁️ Cloud Backend**: Connect to your Render.com/Heroku backend
- **🔄 Hot-swapping**: Switch between backends without restarting
- **💾 Persistent settings**: Your preferences are saved automatically

### 🔍 Smart Connectivity
- **Real-time status**: See ONLINE/OFFLINE/ERROR indicators
- **Auto-detection**: App finds the best available backend automatically
- **Connection testing**: Test both backends with one click
- **Fallback support**: Seamless switch when one backend fails

### 🎨 Enhanced User Interface
- New "Backend Configuration" section in Account Settings
- Visual radio button selection for backend modes
- Detailed status messages and feedback
- Intuitive configuration for non-technical users

## 🚀 Key Features

- **🌐 Default Cloud Backend**: Pre-configured with `https://trading-journal-api-9vt9.onrender.com`
- **⚙️ Custom URLs**: Configure your own backend endpoints
- **🔧 Configuration Management**: Centralized settings with ConfigManager
- **📱 Responsive Design**: Works seamlessly across all screen sizes
- **🛡️ Error Handling**: Robust network error management

## 📦 Downloads

Choose the appropriate version for your Mac:

- **Intel Mac**: `Trading Journal-1.4.0.dmg`
- **Apple Silicon Mac**: `Trading Journal-1.4.0-arm64.dmg`

## 🔧 How to Use

1. Install and launch the app
2. Go to **Account Settings** (⚙️ button)
3. Find **"🌐 Backend Configuration"** section
4. Choose your preferred backend (Local or Cloud)
5. Click **"💾 Save Configuration"**
6. Use **"✨ Auto-Detect"** for automatic selection

## ⬆️ Upgrading from v1.3.x

- ✅ All your trades and data are preserved
- ✅ Screenshots and attachments remain intact
- ✅ User settings are maintained
- ✅ Automatic migration to new configuration system

## 🐛 Bug Fixes

- Improved embedded server stability
- Better connection timeout handling
- Enhanced error messages for network issues
- Optimized API request handling

## 🌟 Why This Update?

This release addresses the common issue where the embedded backend might fail in packaged apps. Now you have multiple options:

1. **Backend issues?** → Switch to cloud backend
2. **Want data sync?** → Use your personal cloud backend  
3. **Offline usage?** → Local backend works independently
4. **Enterprise setup?** → Point to your internal server

## 💡 Pro Tips

- Use **Auto-Detect** on first launch for optimal setup
- **Test Connections** regularly to ensure backend health
- Keep both backends configured for maximum reliability
- Cloud backend requires internet connection

## 🔮 Coming Soon

- Automatic data synchronization between backends
- Multiple cloud backend support
- Import/Export functionality
- Backup and restore capabilities

---

**Full changelog**: See [RELEASE_NOTES_1.4.0.md](RELEASE_NOTES_1.4.0.md) for detailed technical information.

*Happy trading! 📈*