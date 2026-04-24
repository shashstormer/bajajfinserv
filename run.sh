#!/bin/bash

cleanup() {
    echo "Stopping servers..."
    kill $(jobs -p)
    exit
}

trap cleanup SIGINT SIGTERM

echo "Starting Bajaj Finserv Health Challenge Application..."

echo "Setting up Backend..."
cd backend
npm install
npm start &
BACKEND_PID=$!
cd ..

echo "Setting up Frontend..."
cd frontend
npm install
npm run dev -- -p 3001 &
FRONTEND_PID=$!
cd ..

echo "--------------------------------------------------"
echo "Backend running on http://localhost:5005"
echo "Frontend running on http://localhost:3001"
echo "Press Ctrl+C to stop both servers."
echo "--------------------------------------------------"

wait
