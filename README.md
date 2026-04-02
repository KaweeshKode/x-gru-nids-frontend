# X-GRU NIDS Frontend

React + Vite dashboard for network intrusion detection analysis.

This frontend lets analysts upload traffic CSV data, review predicted windows, inspect SHAP/LIME explanations, and monitor XAI quality and forensic case summaries.

## Key Features

- CSV upload workflow for traffic analysis
- Alert triage table with:
	- label filtering (`suspicious + attack`, `all`, `attack`, `suspicious`, `normal`)
	- search by window/row/label
	- minimum alert score filter
	- sorting by severity, alert score, or attack probability
- Per-window explainability panel:
	- LIME local contribution chart
	- SHAP aggregated contribution chart
	- signed feature effects (toward/against predicted class)
- Global insights:
	- overall feature-importance chart for current upload
	- overview chart of normal/suspicious/attack counts
- XAI quality tab:
	- mean Jaccard similarity (SHAP vs LIME agreement)
	- SHAP/LIME fidelity
	- SHAP/LIME stability
	- explained case count
- Forensic tab:
	- forensic summary metrics
	- top shared indicators
	- priority case cards with recommendations
- Responsive layout for desktop, tablet, and mobile

## Tech Stack

- React 19
- Vite 7
- Axios
- Recharts
- Lucide React
- ESLint 9

## Project Structure

```
src/
	components/
		charts/
		layout/
	data/
	hooks/
	services/
	utils/
	App.jsx
	App.css
	index.css
	main.jsx
```

## Prerequisites

- Node.js 18+ (Node.js 20 LTS recommended)
- npm
- Running backend API for analysis endpoints

## Configuration

Set the backend URL using a Vite environment variable.

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

If not set, the app defaults to `http://127.0.0.1:8000`.

## Backend Endpoints Used

The frontend expects the following endpoints:

- `GET /model-info`
- `POST /upload-traffic` (multipart/form-data)
- `POST /explain-alert`
- `GET /xai/global-summary`
- `GET /xai/quality-summary`
- `GET /forensic/summary`
- `GET /forensic/cases?limit=25`

## Getting Started

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

Run lint checks:

```bash
npm run lint
```

## Typical Analyst Flow

1. Open the app and confirm model status is loaded.
2. Upload a traffic CSV.
3. Review summary cards and alert table.
4. Filter/sort to focus on suspicious and attack windows.
5. Click `Explain` on a selected window.
6. Review local SHAP/LIME charts and global insights.
7. Check XAI quality metrics for trustworthiness.
8. Inspect forensic cases and recommended analyst actions.

## Notes

- The `Explain` action appears only for non-normal predictions.
- Most tabs depend on a successful upload first.
- Errors from backend responses are surfaced in the UI when available.
