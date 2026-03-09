#!/bin/bash
echo "╔══════════════════════════════════════╗"
echo "║     ANZIL ANIME STORE - STARTING     ║"
echo "╚══════════════════════════════════════╝"

# Check MongoDB
if ! command -v mongod &> /dev/null; then
  echo "⚠️  MongoDB not found. Please install MongoDB first."
  echo "   Ubuntu: sudo apt install mongodb"
  echo "   Mac: brew install mongodb-community"
  exit 1
fi

# Start MongoDB if not running
if ! pgrep -x "mongod" > /dev/null; then
  echo "Starting MongoDB..."
  sudo systemctl start mongod 2>/dev/null || mongod --fork --logpath /tmp/mongod.log --dbpath /tmp/mongodb 2>/dev/null || true
  sleep 2
fi

# Start Backend
echo "Starting Backend API..."
cd backend && npm start &
BACKEND_PID=$!
sleep 3

# Start Frontend
echo "Starting Frontend..."
cd ../frontend && npm start &
FRONTEND_PID=$!

echo ""
echo "✅ Anzil Store is running!"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo "   Admin:    username=admin password=admin"
echo ""
echo "Press Ctrl+C to stop all services"

wait
