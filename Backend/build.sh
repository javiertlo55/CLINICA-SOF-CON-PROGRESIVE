#!/usr/bin/env bash
# Backend/build.sh
# exit on error
set -o errexit

echo "🚀 Starting build process..."

echo "🐍 Python version:"
python --version

echo "📦 Upgrading pip..."
pip install --upgrade pip

echo "📦 Installing Python dependencies..."
pip install -r requirements.txt

echo "📂 Creando superusuario"
python scripts/create_superuser.py

echo "📂 Collecting static files..."
python manage.py collectstatic --no-input

echo "🗄️  Running database migrations..."
python manage.py migrate

echo "✅ Build completed successfully!"