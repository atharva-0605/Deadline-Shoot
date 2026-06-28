# The Last-Minute Life Saver Frontend

This is the React + Vite frontend for **The Last-Minute Life Saver**, styled using premium, custom Vanilla CSS.

It consumes the FastAPI backend's `/analyze` endpoint to render a responsive dashboard visualizing Eisenhower priority quadrants, deadline risk profiles, daily missions, and proactive messaging drafts.

## Setup Instructions

### 1. Install Node.js Dependencies

Navigate to this directory and install all node packages:

```bash
cd frontend
npm install
```

### 2. Start the Development Server

Launch Vite's development server locally:

```bash
npm run dev
```

The app will start at `http://localhost:5173`. Make sure the FastAPI backend is running concurrently on port `8000` (`http://localhost:8000`).

## UI Dashboard Features

- **Dynamic Priority & Risk Badges**: Color-coded badges mapping Eisenhower priority categorizations and immediate risk rankings.
- **Cheklist Missions**: Checklist layout mapping today's top steps with strike-through completions.
- **Copy-to-Clipboard**: Copy proactive action templates with transient copied status indicators.
- **Emergency Recovery Styling**: Dynamic interface borders and warnings displaying when the backend determines high scheduling risk.
