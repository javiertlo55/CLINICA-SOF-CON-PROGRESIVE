#!/usr/bin/env bash
# build.sh para React + Vite en Render

echo "📦 Instalando dependencias..."
npm install

echo "🔨 Creando build de producción..."
npm run build

echo "✅ Build de Vite completado exitosamente"
echo "📁 Directorio de build: dist/"