#!/bin/bash

echo "🔧 Fixing Turbopack Cache Corruption..."
echo ""

# Stop any running Next.js processes
echo "1️⃣ Stopping any running Next.js processes..."
pkill -f "next dev" 2>/dev/null || true
sleep 2

# Remove corrupted cache
echo "2️⃣ Removing corrupted cache files..."
rm -rf .next
rm -rf node_modules/.cache
rm -rf .turbo

# Clear system temp files (macOS)
if [ -d "$TMPDIR" ]; then
    echo "3️⃣ Clearing system temp files..."
    rm -rf "$TMPDIR/next-*" 2>/dev/null || true
fi

echo ""
echo "✅ Cache cleared successfully!"
echo ""
echo "🚀 Now run: npm run dev"
echo ""
echo "💡 Tip: We've disabled Turbopack by default to prevent this issue."
echo "   If you want to use Turbopack, run: npm run dev:turbo"
echo ""
