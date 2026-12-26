from pathlib import Path
import warnings

import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "mymodel.pkl"

app = FastAPI(
    title="House Price Prediction API",
    description="Predicts a house price from size, bedrooms, bathrooms and floors.",
    version="1.0.0",
)

# Vite's local development server.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

try:
    # Suppress only the estimator's version warning if the environment differs.
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        model = joblib.load(MODEL_PATH)
    if getattr(model, "n_features_in_", None) != 4:
        raise ValueError("The loaded model must accept exactly 4 input features.")
except Exception as exc:
    model = None
    MODEL_LOAD_ERROR = str(exc)
else:
    MODEL_LOAD_ERROR = None


class HouseFeatures(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    house_size: float = Field(gt=0, le=1_000_000, description="House size in square feet")
    bedrooms: int = Field(ge=0, le=50)
    bathrooms: float = Field(ge=0, le=50)
    floors: int = Field(ge=1, le=100)


@app.get("/")
def root():
    return {"message": "House Price Prediction API is running", "docs": "/docs"}


@app.get("/health")
def health():
    if model is None:
        raise HTTPException(status_code=503, detail=f"Model failed to load: {MODEL_LOAD_ERROR}")
    return {"status": "ok", "model_loaded": True}


@app.post("/predict")
def predict(features: HouseFeatures):
    if model is None:
        raise HTTPException(status_code=503, detail=f"Model failed to load: {MODEL_LOAD_ERROR}")

    # Keep the exact feature order used during training.
    input_data = np.array([[
        features.house_size,
        features.bedrooms,
        features.bathrooms,
        features.floors,
    ]], dtype=float)

    try:
        prediction = float(model.predict(input_data)[0])
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {exc}")

    if not np.isfinite(prediction):
        raise HTTPException(status_code=500, detail="Model returned an invalid prediction.")

    return {
        "predicted_price": round(prediction, 2),
        "currency": "INR",
        "input": features.model_dump(),
    }
