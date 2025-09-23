# Changelog

All notable changes to the Trading Journal App will be documented in this file.

## [1.4.4] - 2025-09-23

### 🔧 Critical Bug Fixes
- **Fixed "Cannot read properties of undefined (reading 'toLocaleString')"** error on Windows/cross-platform
- **Robust Numeric Handling**: Added safe defaults for all numeric operations (P&L, quantities, prices)
- **Dashboard Stability**: Enhanced error handling in dashboard loading with detailed fallbacks
- **Cross-Platform Compatibility**: Improved data validation for different environments

### 🛡️ Data Safety
- **Safe Number Utility**: Added `safeNumber()` function to handle undefined/null values
- **Default Values**: All metrics now have safe defaults (0 for numeric values, empty arrays for lists)
- **Error Resilience**: Dashboard continues to work even with malformed/missing API data
- **Logging Enhancement**: Better error logging for debugging dashboard issues

### 🐛 Specific Fixes
- **Metrics Rendering**: Safe handling of totalPnL, winRate, profitFactor values
- **Trade Display**: Protected quantity, entryPrice, totalValue from being undefined
- **Calendar Display**: Robust P&L calculations with fallback values
- **Current Capital**: Safe arithmetic operations for capital calculations

### 🌍 Platform Support
- **Windows Compatibility**: Resolved JavaScript errors specific to Windows Electron builds
- **Cross-Browser Support**: Enhanced compatibility across different JavaScript engines
- **Development Environment**: Better handling of development vs production data states

## [1.4.3] - 2025-09-23

### 💬 Improved Error Messages
- **Clearer Login Errors**: Distinct messages for "Email not found" vs "Incorrect password"
- **Better Registration Feedback**: Specific message when email already exists with suggestion to login instead
- **Enhanced UI**: Improved error alert styling with icons and better visual hierarchy
- **User-Friendly Language**: More helpful error messages that guide users to the right action

### 🎨 UI/UX Improvements
- **Alert System**: Enhanced alert styling with icons (⚠️, ✅, ℹ️) and colored left borders
- **Better Error Display**: Improved padding, shadows, and typography for error messages
- **Consistent Messaging**: Unified error message format across both local and cloud backends

### 🔧 Backend Consistency
- **Unified Error Format**: Both local and cloud backends now return detailed error messages
- **Better API Response**: Frontend prioritizes detailed 'message' field over generic 'error' field
- **Improved Debugging**: Enhanced error logging and more informative API responses

## [1.4.2] - 2025-09-23

### ☁️ Cloud-First Architecture
- **Default Cloud Backend**: New accounts are now created on cloud backend by default
- **Better User Experience**: No more local-only accounts that can't be accessed elsewhere
- **Centralized Data**: All user data stored securely on professional cloud infrastructure
- **Account Migration**: Existing local accounts can switch to cloud mode in Account Settings

### 🔧 Configuration Changes
- **Cloud Mode Default**: ConfigManager now defaults to 'cloud' instead of 'local'
- **Auto-Detection Priority**: Cloud backend tested first during auto-detection
- **Seamless Fallback**: Still supports local backend for offline usage

### 🗑️ Data Cleanup
- **Manual Account Removal**: Cleaned up problematic local accounts
- **Fresh Start**: Users can now create accounts properly on cloud infrastructure

## [1.4.1] - 2025-09-23

### 🗑️ Account Deletion Fix
- **Fixed Delete Account Button**: The red "Delete Account" button in Account Settings now works correctly with local backend
- **Added Missing Endpoint**: Implemented `DELETE /api/auth/delete` in embedded-server.js
- **Complete Data Cleanup**: Deletes all user trades, attachments, and account data in a single transaction
- **Double Confirmation**: Maintains security with confirmation prompts ("DELETE" text required)

### 🔧 Technical Improvements
- **Backend Consistency**: Local backend now has same account deletion capabilities as cloud backend
- **Data Integrity**: Proper cleanup sequence: attachments → trades → user account
- **Error Handling**: Better logging and error messages for account deletion process

### 🧹 Data Management
- **Persistent Trade Cleanup**: Removes leftover example/demo trades when deleting account
- **Storage Cleanup**: Automatically saves changes to disk after account deletion

## [1.4.0] - 2025-09-22

### 🌐 Backend Architecture Overhaul
- **Flexible Backend Selection**: Choose between local (embedded) and cloud (Render.com) backends
- **Automatic Detection**: Smart backend detection and failover system
- **Cloud Backend**: Professional hosted backend at https://trading-journal-api-9vt9.onrender.com
- **Dynamic Configuration**: Backend settings configurable through Account Settings UI

### ⚡ Startup Improvements
- **Resilient Loading**: Frontend loads even if local backend fails
- **Background Detection**: Automatic backend availability testing on startup
- **User Notifications**: Visual feedback on backend status and connectivity
- **Fallback System**: Seamless switch to cloud backend if local backend unavailable

### 🔧 Technical Enhancements
- **Dynamic API Calls**: All API calls now use configurable backend URLs
- **Configuration Manager**: Centralized backend configuration management
- **Improved Error Handling**: Better error messages and recovery options
- **Version Compatibility**: Maintains compatibility with existing local data

## [1.3.0] - 2025-09-22

### 🎯 Major Feature: Data Persistence
- **Persistent Data Storage**: Your accounts, trades, and screenshots are now saved permanently
- **No More Data Loss**: Application remembers everything even after restart
- **Automatic Saving**: Data saved automatically every 30 seconds and after each action
- **JSON File Storage**: Clean, readable data format stored locally in `data/` folder
- **Graceful Shutdown**: Data saved safely when closing the application

### 🧹 User Experience Improvements
- **Clear All Trades Button**: Easy way to clean up demo data or start fresh
- **Better Account Management**: Accounts persist between sessions
- **Improved Demo Experience**: Demo account starts clean but data persists if you add trades

### 🔧 Technical Enhancements
- **File System Integration**: Robust file-based storage with error handling
- **Memory + Disk**: Fast in-memory operations backed by disk persistence
- **Crash Recovery**: Data recovery even after unexpected shutdowns
- **Background Saving**: Non-blocking automatic data backup

## [1.2.0] - 2025-09-22

### 🎨 Custom Application Icon
- **Professional Icon**: Beautiful purple trading-themed application icon
- **Multi-Platform**: High-quality icons for both macOS and Windows
- **High Resolution**: Support for Retina displays and 4K screens

## [1.1.0] - 2025-09-22

### 🎉 New Features
- **Screenshot Attachments**: Upload and manage screenshots for your trades
  - Support for all image formats (PNG, JPG, GIF, etc.)
  - File size limit of 5MB per image
  - Real-time preview and display
  - Easy deletion with confirmation dialog
- **Enhanced Trade Details Modal**: 
  - Tabbed interface with Comments and Screenshots sections
  - Improved user experience with better visual feedback
  - Screenshot counter in tab title

### 🔧 Improvements
- **File Upload Processing**: Real file handling with multer middleware
- **Better Error Handling**: Improved user feedback for upload/delete operations
- **Authentication**: Modal automatically closes when user logs out
- **Code Quality**: Removed duplicate API endpoints and cleaned up server code
- **User Interface**: Removed test account, keeping only the demo account

### 🐛 Bug Fixes
- Fixed modal persistence after user logout
- Resolved server startup issues with proper endpoint structure
- Corrected screenshot deletion functionality
- Fixed duplicate API endpoint definitions

### 🛠 Technical Changes
- Added multer for proper file upload handling
- Implemented base64 data URL storage for images
- Added comprehensive logging for debugging
- Improved backend API structure and error responses

## [1.0.0] - 2025-09-22

### 🎉 Initial Release
- **Core Trading Journal**: Full-featured trading journal with trade management
- **User Authentication**: Secure login and registration system
- **Dashboard Analytics**: Comprehensive trading performance metrics
- **Trade Management**: Add, edit, and manage trading positions
- **Calendar View**: Visual trading calendar with P&L tracking
- **Account Management**: User profile and settings management
- **Demo Account**: Quick access demo account for testing