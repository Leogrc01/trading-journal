#!/bin/bash

echo "🚀 Starting Trading Journal Application..."

# Get the directory of this script
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/../backend"

# Check if backend directory exists
if [ ! -d "$BACKEND_DIR" ]; then
    echo "❌ Backend directory not found at $BACKEND_DIR"
    echo "Please ensure the backend is located at ../backend relative to this script"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "📦 Installing dependencies..."
npm install

echo "🔧 Starting backend server..."
cd "$BACKEND_DIR"
npm install

# Start backend in background
npm start &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

echo "🖥️  Starting Electron app..."
cd "$SCRIPT_DIR"
npm start

# When Electron closes, kill the backend
echo "🛑 Stopping backend server..."
kill $BACKEND_PID 2>/dev/null

echo "✅ Application closed."