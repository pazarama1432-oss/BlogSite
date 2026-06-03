#!/bin/bash
# Quick Start Script for Blog Website

echo "🚀 Blog Sitesi - Quick Start"
echo "=============================="
echo ""

# Check MongoDB
echo "📊 MongoDB kontrol ediliyor..."
if command -v mongod &> /dev/null; then
    echo "✅ MongoDB yüklü"
else
    echo "❌ MongoDB yüklü değil"
    echo "   Indirin: https://www.mongodb.com/try/download/community"
fi

# Check Node.js
echo ""
echo "📦 Node.js kontrol ediliyor..."
node --version
npm --version

# Start servers
echo ""
echo "🎯 Sunucular başlatılıyor..."
echo ""
echo "IMPORTANT: 3 ayrı terminal açın ve bu komutları çalıştırın:"
echo ""
echo "Terminal 1 - MongoDB:"
echo "  mongod"
echo ""
echo "Terminal 2 - Frontend (Port 5174):"
echo "  cd \"c:\Users\PC1\Desktop\h.u\Blog sitesi oluştur\""
echo "  npm run dev"
echo ""
echo "Terminal 3 - Backend (Port 5000):"
echo "  npm run dev:backend"
echo ""
echo "Terminal 4 - Test:"
echo "  curl http://localhost:5000/api/health"
echo ""
echo "=============================="
echo "Hazırlanıyor... Ctrl+C ile çık"
echo ""

# Keep script running
read -p "Devam etmek için Enter'a basın..."
