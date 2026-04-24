#!/bin/bash

cleanup() {
    echo "Stopping backend..."
    kill $(jobs -p)
    exit
}

trap cleanup SIGINT SIGTERM

echo "Starting Bajaj Finserv Health Challenge Application..."

echo "Starting Backend (serving HTML + API)..."
cd backend
npm install
npm start
