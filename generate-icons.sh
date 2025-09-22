#!/bin/bash

# Script to generate app icons from a source PNG image
# Usage: ./generate-icons.sh

echo "🎨 Trading Journal - Icon Generation Script"
echo "=========================================="

# Check if source image exists
SOURCE_IMAGE="assets/icon.png"
if [ ! -f "$SOURCE_IMAGE" ]; then
    echo "❌ Error: Source image not found at $SOURCE_IMAGE"
    echo "Please save your icon as assets/icon.png first"
    exit 1
fi

echo "📁 Creating icon directories..."
mkdir -p assets/icons

# Generate different sizes for PNG icons
echo "🖼️ Generating PNG icons..."
sips -z 16 16 "$SOURCE_IMAGE" --out "assets/icons/icon-16x16.png" 2>/dev/null
sips -z 32 32 "$SOURCE_IMAGE" --out "assets/icons/icon-32x32.png" 2>/dev/null
sips -z 48 48 "$SOURCE_IMAGE" --out "assets/icons/icon-48x48.png" 2>/dev/null
sips -z 64 64 "$SOURCE_IMAGE" --out "assets/icons/icon-64x64.png" 2>/dev/null
sips -z 128 128 "$SOURCE_IMAGE" --out "assets/icons/icon-128x128.png" 2>/dev/null
sips -z 256 256 "$SOURCE_IMAGE" --out "assets/icons/icon-256x256.png" 2>/dev/null
sips -z 512 512 "$SOURCE_IMAGE" --out "assets/icons/icon-512x512.png" 2>/dev/null
sips -z 1024 1024 "$SOURCE_IMAGE" --out "assets/icons/icon-1024x1024.png" 2>/dev/null

# Create ICNS file for macOS (requires iconutil)
echo "🍎 Generating macOS ICNS file..."
if command -v iconutil >/dev/null 2>&1; then
    # Create iconset folder
    mkdir -p "assets/icons/icon.iconset"
    
    # Copy PNG files to iconset with proper naming
    cp "assets/icons/icon-16x16.png" "assets/icons/icon.iconset/icon_16x16.png"
    cp "assets/icons/icon-32x32.png" "assets/icons/icon.iconset/icon_16x16@2x.png"
    cp "assets/icons/icon-32x32.png" "assets/icons/icon.iconset/icon_32x32.png" 
    cp "assets/icons/icon-64x64.png" "assets/icons/icon.iconset/icon_32x32@2x.png"
    cp "assets/icons/icon-128x128.png" "assets/icons/icon.iconset/icon_128x128.png"
    cp "assets/icons/icon-256x256.png" "assets/icons/icon.iconset/icon_128x128@2x.png"
    cp "assets/icons/icon-256x256.png" "assets/icons/icon.iconset/icon_256x256.png"
    cp "assets/icons/icon-512x512.png" "assets/icons/icon.iconset/icon_256x256@2x.png"
    cp "assets/icons/icon-512x512.png" "assets/icons/icon.iconset/icon_512x512.png"
    cp "assets/icons/icon-1024x1024.png" "assets/icons/icon.iconset/icon_512x512@2x.png"
    
    # Generate ICNS
    iconutil -c icns "assets/icons/icon.iconset" -o "assets/icon.icns"
    echo "✅ Generated assets/icon.icns"
    
    # Clean up
    rm -rf "assets/icons/icon.iconset"
else
    echo "⚠️  iconutil not found - ICNS file not generated"
fi

# Create ICO file for Windows (requires ImageMagick or similar)
echo "🪟 Generating Windows ICO file..."
if command -v magick >/dev/null 2>&1; then
    magick "$SOURCE_IMAGE" -resize 256x256 "assets/icon.ico"
    echo "✅ Generated assets/icon.ico"
elif command -v convert >/dev/null 2>&1; then
    convert "$SOURCE_IMAGE" -resize 256x256 "assets/icon.ico"
    echo "✅ Generated assets/icon.ico"
else
    echo "⚠️  ImageMagick not found - ICO file not generated"
    echo "💡 You can install ImageMagick with: brew install imagemagick"
fi

echo ""
echo "🎉 Icon generation complete!"
echo "📋 Generated files:"
ls -la assets/ | grep -E "\.(icns|ico)$" | awk '{print "   " $9 " - " $5 " bytes"}'
echo ""
echo "📁 PNG icons available in assets/icons/"
echo ""
echo "🚀 Next step: Run 'npm run build' to create new app bundles with the custom icon!"