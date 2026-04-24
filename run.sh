#!/bin/bash

cleanup() {
    echo "Stopping backend..."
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

echo "Building Static Frontend..."
cd frontend
npm install
npm run build
cd ..

echo "--------------------------------------------------"
echo "Backend running on http://localhost:5005"
echo "Frontend built to static folder: frontend/out"
echo "Nginx should serve the 'out' directory."
echo "Press Ctrl+C to stop the backend."
echo "--------------------------------------------------"

wait
