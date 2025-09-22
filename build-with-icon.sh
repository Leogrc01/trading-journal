#!/bin/bash

# Complete build script with icon generation
echo "🚀 Trading Journal - Complete Build Script"
echo "=========================================="

# Check if source image exists
SOURCE_IMAGE="assets/icon.png"
if [ ! -f "$SOURCE_IMAGE" ]; then
    echo "❌ Error: Source image not found at $SOURCE_IMAGE"
    echo ""
    echo "📖 Instructions:"
    echo "1. Save your custom icon as 'assets/icon.png'"
    echo "2. Make sure it's at least 1024x1024 pixels"
    echo "3. Run this script again"
    echo ""
    exit 1
fi

echo "✅ Found source icon: $SOURCE_IMAGE"

# Step 1: Generate all icon formats
echo ""
echo "🎨 Step 1: Generating icon formats..."
./generate-icons.sh

# Check if icons were generated successfully
if [ ! -f "assets/icon.icns" ] || [ ! -f "assets/icon.ico" ]; then
    echo "❌ Icon generation failed. Please check the generate-icons.sh script."
    exit 1
fi

echo "✅ Icons generated successfully!"

# Step 2: Clean previous builds
echo ""
echo "🧹 Step 2: Cleaning previous builds..."
rm -rf dist/

# Step 3: Update version for new build with custom icon
echo ""
echo "📝 Step 3: Updating to version 1.2.0 (Custom Icon Release)..."
npm version 1.2.0 --no-git-tag-version

# Step 4: Build for all platforms
echo ""
echo "🔨 Step 4: Building for all platforms..."
echo ""

echo "🍎 Building for macOS..."
npm run build:mac

echo ""
echo "🪟 Building for Windows..."
npm run build:win

# Step 5: Show results
echo ""
echo "🎉 BUILD COMPLETE!"
echo "=================="
echo ""
echo "📦 Generated Files:"
ls -lh dist/ | grep -E "1\.2\.0" | awk '{print "   📁 "$9" - "$5}' || echo "   (No files found - check for errors above)"

echo ""
echo "✨ New in v1.2.0:"
echo "   🎨 Custom application icon"
echo "   📸 Screenshot attachments (from v1.1.0)"
echo "   🎯 Enhanced user interface (from v1.1.0)"
echo ""
echo "🚀 Your Trading Journal app is ready with your custom icon!"