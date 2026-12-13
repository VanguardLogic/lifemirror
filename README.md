<div align="center">
  <img src="client/public/favicon.svg" width="76" height="76" alt="LifeMirror" />
  <h1>LifeMirror</h1>
  <p><strong>Personal telemetry workspace for tasks, recurring bills, fitness logs, mood check-ins, and vault items.</strong></p>
  <p>Runs with a full Express + MongoDB API locally or as a self-contained interactive preview on GitHub Pages backed by browser <code>localStorage</code>.</p>
  <p>
    <a href="https://vanguardlogic.github.io/lifemirror/"><strong>Live Preview</strong></a>
    &nbsp;&middot;&nbsp;
    <a href="https://github.com/VanguardLogic/lifemirror/actions"><strong>Deployments</strong></a>
  </p>
</div>

---

## How it works

```mermaid
flowchart LR
    UI[React + TypeScript Client] --> MODE{VITE_API_URL configured?}
    MODE -->|No / GitHub Pages| PREVIEW[previewStore.ts + localStorage]
    MODE -->|Yes| API[Express REST API]
    API --> MONGO[(MongoDB)]
    PREVIEW --> SEED[Seeded 7-day sample dataset]
```

LifeMirror adapts automatically between two execution modes in [`client/src/services/api.ts`](client/src/services/api.ts):

1. **Interactive Browser Preview (`VITE_PREVIEW_MODE=true` or unset `VITE_API_URL`)**: Automatically opens a seeded workspace backed by `localStorage` (`lifemirror_preview_data_v1`) via [`client/src/services/previewStore.ts`](client/src/services/previewStore.ts). Creating, completing, paying, or deleting tasks, habits, bills, savings goals, fitness logs, mood check-ins, and vault entries persists locally in your browser, with JSON export and reset controls on the **Settings** page.
2. **Full-Stack Backend (`VITE_API_URL` configured)**: Sends REST requests to [`backend/server.js`](backend/server.js) (`GET /api/dashboard/all`, `/api/tasks`, `/api/habits`, `/api/bills`, `/api/savings`, `/api/fitness-logs`, `/api/mood-logs`, `/api/assets`) backed by Mongoose schemas in `backend/src/models/`.

---

## Life Score Calculation

The **Overview** page computes an aggregate 0–100 **Life Score** from five equally normalized 0–10 sub-scores in [`client/src/pages/Dashboard.tsx`](client/src/pages/Dashboard.tsx):

| Pillar | Weight | Scoring Rule |
| --- | --- | --- |
| **Tasks** | 25% | Ratio of completed tasks to total tasks (`5/10` when empty) |
| **Finance** | 20% | `max(0, 10 - unpaidBills * 2)` |
| **Fitness** | 20% | `8/10` when at least one fitness log exists for today, otherwise `4/10` |
| **Mood** | 20% | Today's 0–4 mood rating scaled to 0–10 (`5/10` if unlogged) |
| **Vault** | 15% | `min(10, vaultItems * 2)` |

---

## Modules

- **Overview** (`/`): Compact KPI row (mood snapshot, daily steps, outstanding bills, vault count), 5-axis Chart.js radar, interactive priority actions, and upcoming schedule toggles.
- **Tasks & Habits** (`/tasks`): FullCalendar month/week task view, priority levels (`low`, `medium`, `high`, `meeting`), daily habit streak tracker, and deadline checklist.
- **Finance** (`/finance`): Recurring and one-time bill ledger with paid/due toggles, monthly recurring total, and savings goal progress tracking.
- **Fitness** (`/fitness`): Daily step count, calories burned, latest body weight, and timestamped activity logger (`steps`, `calories_out`, `sleep`, `water_intake`, `workout`, `weight`).
- **Mood Journal** (`/mood`): 5-state mood selector, stress percentage slider, journal note, and historical log list.
- **Digital Vault** (`/vault`): Categorized bookmarks, notes, and credentials with live search and password visibility toggle.
- **Insights** (`/insights`): 7-day wellness index vs. stress trend chart and summary averages for steps, sleep, and task completion.
- **Settings** (`/settings`): Light Mineral / Graphite Dark theme switch, JSON workspace export, demo dataset reset, and session sign-out.

---

## Stack

- **Frontend**: React 19, TypeScript 5.9, Vite 7, React Router 7 (`HashRouter`), Lucide React, Chart.js, FullCalendar
- **Backend (optional local/server)**: Node.js 20, Express, Mongoose, MongoDB

---

## Run Locally

Requires **Node.js 20+**.

```bash
git clone https://github.com/VanguardLogic/lifemirror.git
cd lifemirror

# Install frontend dependencies and start preview mode
cd client
npm install
npm run dev
```

To run with the Express + MongoDB backend:

```bash
# 1. Backend (:5000 by default)
cd backend
npm install
# Configure MONGO_URI and PORT in backend/.env
npm run dev

# 2. Frontend (in another terminal)
cd client
# Set VITE_API_URL=http://localhost:5000/api in client/.env
npm run dev
```

---

## Scripts

| Command | Location | Description |
| --- | --- | --- |
| `npm run dev` | `client/` | Start Vite dev server |
| `npm run lint` | `client/` | Run ESLint across TypeScript/React sources |
| `npm run build` | `client/` | Type-check (`tsc -b`) and build `client/dist` |
| `npm run preview` | `client/` | Preview production build locally |
| `npm run dev` | `backend/` | Start Express API server |
