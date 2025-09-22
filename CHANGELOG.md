# Changelog

All notable changes to the Trading Journal App will be documented in this file.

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