#!/bin/bash

# Trading Journal v1.3.0 Build Script - Data Persistence Release
echo "🎯 Trading Journal v1.3.0 - Data Persistence Release"
echo "===================================================="

# Clean previous builds
echo ""
echo "🧹 Cleaning previous builds..."
rm -rf dist/

echo ""
echo "📝 Building version 1.3.0 with:"
echo "   💾 Persistent data storage"
echo "   🧹 Clear all trades feature"  
echo "   📁 Automatic data backup"
echo "   🔒 No more data loss"
echo ""

# Build for all platforms
echo "🔨 Building for all platforms..."

echo ""
echo "🍎 Building for macOS..."
npm run build:mac

echo ""
echo "🪟 Building for Windows..."
npm run build:win

# Show results
echo ""
echo "🎉 BUILD COMPLETE - v1.3.0!"
echo "=========================="
echo ""
echo "📦 Generated Files:"
echo "🪟 Windows:"
ls -lh dist/ | grep "1.3.0.exe" | awk '{print "   📁 "$9" - "$5}' 
echo ""
echo "🍎 macOS:"
ls -lh dist/ | grep "1.3.0.*dmg" | awk '{print "   📁 "$9" - "$5}'

echo ""
echo "✨ NEW IN v1.3.0:"
echo "   💾 PERSISTENT DATA STORAGE - Your data never gets lost!"
echo "   🧹 Clear All Trades button for easy cleanup"
echo "   🔒 Automatic saving every 30 seconds + after each action"
echo "   📁 Local JSON files for reliable data storage"
echo "   🚀 Fast in-memory operations with disk reliability"
echo ""
echo "🎯 MAJOR BENEFITS:"
echo "   ✅ No more recreating accounts after restart"
echo "   ✅ All trades and screenshots persist forever"
echo "   ✅ Demo account starts clean but remembers additions"
echo "   ✅ Crash recovery - even unexpected shutdowns safe"
echo ""
echo "🚀 Your Trading Journal is now truly persistent!"