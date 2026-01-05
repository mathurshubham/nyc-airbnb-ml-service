from fastapi import FastAPI, HTTPException
from contextlib import asynccontextmanager
import joblib
import pandas as pd
import numpy as np
from src.schemas import AirbnbListing, PredictionResponse

# Global storage for the model
model_artifacts = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load model on startup
    try:
        model_path = "models/model_pipeline.pkl"
        print(f"Loading model from {model_path}...")
        model_artifacts["model"] = joblib.load(model_path)
        print("Model loaded successfully.")
    except FileNotFoundError:
        print("Error: Model file not found. Make sure to train the model first.")
        model_artifacts["model"] = None
    
    yield
    
    # Clean up on shutdown
    model_artifacts.clear()

app = FastAPI(title="Airbnb Pricing API", lifespan=lifespan)

@app.get("/")
def health_check():
    return {"status": "ok", "service": "airbnb-pricing-prediction"}

@app.post("/predict", response_model=PredictionResponse)
def predict_price(listing: AirbnbListing):
    if not model_artifacts["model"]:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    try:
        # Convert Pydantic object to DataFrame
        data = listing.model_dump() # use .dict() if pydantic v1
        df = pd.DataFrame([data])
        
        # Predict (returns log1p price)
        log_price = model_artifacts["model"].predict(df)
        
        # Convert back to dollars (expm1)
        price = np.expm1(log_price)[0]
        
        return {"suggested_price": round(float(price), 2)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))