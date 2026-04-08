# CleverBooks - Courier Settlement Reconciliation & Alert Engine

## Overview
This is a full-stack MERN application that serves as a Courier Settlement Reconciliation & Alert Engine.

🎥 **[Watch the Video Walkthrough Here](https://drive.google.com/file/d/1GZdjSg4v-cnWg9KNhpugVMBRssbZxbJR/view?usp=sharing)**

## Project Structure
- `server/`: Express + Node.js + MongoDB backend. Uses BullMQ + Redis for background discrepancy notifications.
- `client/`: Vite + React + Tailwind CSS frontend.

## Prerequisites
- Node.js (v18+)
- Docker & Docker Compose (for MongoDB and Redis)

## Setup Instructions

### 1. Start Database & Queue Services
```bash
docker-compose up -d
```
This will start MongoDB and Redis in the background.

### 2. Run Backend
```bash
cd server
npm install
node scripts/seed.js   # Generates 50 mock orders and seed_settlements.csv
npm run dev
```

### 3. Run Frontend
In a new terminal:
```bash
cd client
npm install
npm run dev
```

## Design Decisions
1. **Decoupled Notification Service**: According to the hard requirements, the reconciliation engine simply publishes a JSON payload to a `DiscrepancyQueue` via `BullMQ`. A separate worker instance (initialized in `server/services/worker.js`) consumes this queue to simulate webhook hits via axios.
2. **Exponential Backoff**: Configured directly inside the BullMQ job addition code (`attempts: 3, backoff: { type: 'exponential', delay: 2000 }`).
3. **Idempotency**: An upload requires a `batchId` column. The backend queries `Settlement.findOne({batchId})` and denies duplicate processing of the same CSV file payload.
4. **Minimal yet Modern UI**: Tailwind CSS coupled with React Router allows for clean dashboard pages that map to each data model directly (Settlements, Jobs, Notifications).

## Assumptions
- We assume that if `rtoCharge > 0` but order is `DELIVERED`, it evaluates to a "Phantom RTO Charge" discrepancy.
- We assume that merchants handle uploads via a single backend upload `POST` request accepting a `.csv` payload containing a standard set of settlement columns.
- The external webhook is configured globally to hit `webhook.site` (currently a placeholder in `worker.js`).
