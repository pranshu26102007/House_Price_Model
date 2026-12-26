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
API documentation: http://127.0.0.1:8000/docs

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

Open the URL printed by Vite (normally http://localhost:5173).

Keep both terminals running while using the app.

## Input features

The model expects exactly these four numeric features, in this order:

1. House Size (sqft)
2. Number of Bedrooms
3. Number of Bathrooms
4. Number of Floors

The prediction is displayed in Indian Rupees (₹).

## API

`POST /predict`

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

`GET /health` checks that the model loaded successfully.

## Model compatibility note

The uploaded pickle contains a scikit-learn `LinearRegression` estimator trained with scikit-learn 1.6.1. The backend requirements pin scikit-learn to 1.6.1 to match the model's training version. Pickle files should only be loaded from trusted sources.
