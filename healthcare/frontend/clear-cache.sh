#!/bin/bash

echo "🧹 Clearing Next.js cache..."

# Remove .next directory
rm -rf .next

# Remove node_modules cache
rm -rf node_modules/.cache

# Remove turbopack cache
rm -rf .turbopack

echo "✅ Cache cleared!"
echo ""
echo "Now restart the dev server:"
echo "  npm run dev"
