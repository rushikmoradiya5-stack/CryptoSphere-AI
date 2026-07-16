# CryptoSphere AI

AI-powered crypto trading psychology platform with real-time market data, portfolio tracking, and behavioral analysis.

## Tech Stack

- **Frontend:** React + Vite + Tailwind CSS + Redux
- **Backend:** Node.js + Express (in-memory database)
- **ML Service:** Python + FastAPI (emotion scoring & AI chatbot)

## Prerequisites

- Node.js 18+
- Python 3.10+

## Setup

### 1. Install dependencies

```bash
npm run install-all
```

### 2. Python virtual environment (ML service)

```bash
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r ml-service/requirements.txt
```

### 3. Environment variables

Copy the example env files and fill in your values:

```bash
copy server\.env.example server\.env
copy ml-service\.env.example ml-service\.env
```

### 4. Run the project

```bash
npm run dev
```

This starts all three services:

| Service    | URL                      |
|------------|--------------------------|
| Frontend   | http://localhost:5173    |
| API Server | http://localhost:8000    |
| ML Service | http://localhost:8001    |

## Project Structure

```
├── client/       # React frontend
├── server/       # Express API
├── ml-service/   # FastAPI psychology engine
└── package.json  # Root scripts (concurrently)
```

## Scripts

| Command              | Description                    |
|----------------------|--------------------------------|
| `npm run dev`        | Start all services             |
| `npm run dev:client` | Frontend only                  |
| `npm run dev:server` | Backend only                   |
| `npm run dev:ml`     | ML service only                |
| `npm run install-all`| Install all npm dependencies   |
