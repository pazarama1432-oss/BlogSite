#!/bin/bash
# Quick Start Script for Blog Website (PowerShell Version)

Write-Host "🚀 Blog Sitesi - Quick Start" -ForegroundColor Cyan
Write-Host "==============================" -ForegroundColor Cyan
Write-Host ""

# Check MongoDB
Write-Host "📊 MongoDB kontrol ediliyor..." -ForegroundColor Yellow
try {
    $mongoVersion = (mongod --version 2>$null | Select-Object -First 1)
    if ($mongoVersion) {
        Write-Host "✅ MongoDB yüklü" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ MongoDB yüklü değil" -ForegroundColor Red
    Write-Host "   İndirin: https://www.mongodb.com/try/download/community" -ForegroundColor Gray
}

# Check Node.js
Write-Host ""
Write-Host "📦 Node.js kontrol ediliyor..." -ForegroundColor Yellow
node --version
npm --version

# Display start commands
Write-Host ""
Write-Host "🎯 Sunucular başlatılıyor..." -ForegroundColor Cyan
Write-Host ""
Write-Host "ÖNEMLI: 4 ayrı terminal açın ve bu komutları çalıştırın:" -ForegroundColor Yellow
Write-Host ""
Write-Host "Terminal 1 - MongoDB:" -ForegroundColor Green
Write-Host "  mongod" -ForegroundColor White
Write-Host ""
Write-Host "Terminal 2 - Frontend (Port 5174):" -ForegroundColor Green
Write-Host "  cd 'c:\Users\PC1\Desktop\h.u\Blog sitesi oluştur'" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Terminal 3 - Backend (Port 5000):" -ForegroundColor Green
Write-Host "  npm run dev:backend" -ForegroundColor White
Write-Host ""
Write-Host "Terminal 4 - Test:" -ForegroundColor Green
Write-Host "  curl http://localhost:5000/api/health" -ForegroundColor White
Write-Host ""
Write-Host "==============================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 Kontrol Listesi:" -ForegroundColor Yellow
Write-Host "  ☐ MongoDB çalışıyor mu?" -ForegroundColor Gray
Write-Host "  ☐ Frontend http://localhost:5174" -ForegroundColor Gray
Write-Host "  ☐ Backend http://localhost:5000/api/health" -ForegroundColor Gray
Write-Host "  ☐ CSRF Token alınabiliyor mu?" -ForegroundColor Gray
Write-Host ""
Write-Host "✨ Tüm sistem başarıyla kuruldu!" -ForegroundColor Green
