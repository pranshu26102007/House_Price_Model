# House Price Prediction — React + FastAPI

A full-stack house-price prediction app using your uploaded `LinearRegression` model.

## Project structure

```text
house_price_prediction_app/
├── backend/
│   ├── main.py
│   ├── mymodel.pkl
│   └── requirements.txt
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        └── style.css
```

## 1. Run the backend (Windows)

Open PowerShell in the project folder:

```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend API: http://127.0.0.1:8000  
API documentation: http://127.0.0.1:8000/api/docs

If PowerShell blocks activation, run this once in that terminal:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```
Then activate the environment again.

## 2. Run the React frontend

Open a **second** PowerShell terminal in the project folder:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173). Vite automatically proxies `/api` requests to `http://127.0.0.1:8000`.

Keep both terminals running while using the app.

## Deploy on Vercel (Frontend + Backend in one project)

The root [`vercel.json`](vercel.json) configures **Vercel Services** to deploy both `frontend/` (Vite + React) and `backend/` (FastAPI) together under a single URL:

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Keep **Root Directory** as `./` (the repository root — do **not** set it to `frontend`).
4. Click **Deploy** (no environment variables are required).

If you are updating an existing Vercel project where Root Directory was set to `frontend`, change **Settings → General → Root Directory** back to empty / `.` and redeploy.

## Input features

The model expects exactly these four numeric features, in this order:

1. House Size (sqft)
2. Number of Bedrooms
3. Number of Bathrooms
4. Number of Floors

The prediction is displayed in Indian Rupees (₹).

## API

`POST /api/predict` (also available at `POST /predict` locally)

Example request:
```json
{
  "house_size": 1500,
  "bedrooms": 3,
  "bathrooms": 2,
  "floors": 1
}
```

Example response:
```json
{
  "predicted_price": 1234567.89,
  "currency": "INR"
}
```

`GET /api/health` (or `GET /health` locally) checks that the model loaded successfully.

## Model compatibility note

The uploaded pickle contains a scikit-learn `LinearRegression` estimator trained with scikit-learn 1.6.1. The backend requirements pin scikit-learn to 1.6.1 and numpy to `>=2.0,<2.3` to match the model's training environment. Pickle files should only be loaded from trusted sources.
