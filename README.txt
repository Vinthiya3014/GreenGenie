
# GreenGenie – FullStack Demo

## Folders
- `frontend/` — static HTML/CSS/JS pages
- `backend/` — Node.js + Express API

## Run backend (Windows PowerShell)
1. Install Node.js LTS from nodejs.org (enable "Add to PATH").
2. If PowerShell blocks npm scripts:
   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   ```
3. Install dependencies & start:
   ```powershell
   cd backend
   npm install
   npm start
   ```
   You should see: `GreenGenie API running on http://localhost:5000`

## Open frontend
Open files in `frontend/` directly in your browser:
- `login.html` → `home.html` → `calculator.html` / `tips.html` / `challenges.html` / `leaderboard.html`

The pages call the backend at `http://localhost:5000` for tips, challenges, leaderboard and to save calculator entries.

## Notes
- Data is in-memory (resets on server restart). Perfect for hackathon demo.
- You can deploy backend to Render/Railway later and change the URLs in the frontend.
