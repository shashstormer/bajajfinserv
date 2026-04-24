# SRM Full Stack Engineering Challenge

This project implements a REST API and a Next.js frontend to process and visualize node hierarchies.

## Features
- **REST API**: processes a list of nodes and returns trees, cycles, and summary statistics.
- **Next.js Frontend**: Premium UI with glassmorphism, animations (Framer Motion), and interactive tree visualization.
- **Cycle Detection**: Correcty identifies cycles and independent trees.
- **Diamond Case Handling**: Silently discards subsequent parent edges for a child as per rules.

## Quick Start (Run Everything)
To start both the backend and frontend with a single command:
```bash
./run.sh
```

## Manual Setup

### Backend
1. `cd backend`
2. `npm install`
3. Create a `.env` file:
   ```env
   USER_ID=fullname_ddmmyyyy
   EMAIL_ID=college_email@college.edu
   ROLL_NUMBER=COLLEGE_ROLL_NUMBER
   PORT=5001
   ```
4. `npm start`

### Frontend
1. `cd frontend`
2. `npm install`
3. Create a `.env` file:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5001/bfhl
   ```
4. `npm run dev` (Runs on port 3001)

## API Specification
- **Endpoint**: `POST /bfhl`
- **Request Body**: `{"data": ["A->B", "A->C"]}`
- **Response**: Detailed hierarchy analysis including depth, roots, and summary.
