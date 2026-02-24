#!/bin/bash

# Script to run Prettier on all .ts, .tsx, and .jsx files using Bun

echo "🎨 Running Prettier on TypeScript and JSX files..."

# Check if Bun is installed
if ! command -v bun &> /dev/null; then
    echo "❌ Bun not found. Please install Bun first."
    exit 1
fi

# Install Prettier if not already installed
if ! bun pm list prettier &> /dev/null; then
    echo "📦 Installing Prettier..."
    bun add --dev prettier
fi

# Run Prettier on all TypeScript and JSX files
echo "🔧 Formatting files..."
bunx prettier --write "**/*.{ts,tsx,jsx}" --ignore-path .gitignore

echo "✅ Done! All TypeScript and JSX files have been formatted."
