import pandas as pd
import numpy as np
import joblib
import warnings
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from xgboost import XGBRegressor
from sklearn.metrics import mean_squared_error

# Import custom transformers
# Note: This assumes your features.py is in the same folder (src/ml/features.py)
# If features.py is in src/ml/, we need to make sure python can find it.
# Ideally, move features.py to src/features.py for simplicity or adjust import.
# For now, let's assume features.py is in src/ml/ and we run this as a module.
from src.ml.features import HaversineDistanceTransformer, Log1pTransformer

# Suppress warnings
warnings.filterwarnings("ignore")

DATA_PATH = "data/AB_NYC_2019.csv"
MODEL_PATH = "models/model_pipeline.pkl"

def load_data(path):
    print(f"Loading data from {path}...")
    df = pd.read_csv(path)
    
    # Basic Cleaning
    df = df.drop(['id', 'host_id', 'host_name'], axis=1)
    df['reviews_per_month'] = df['reviews_per_month'].fillna(0)
    df['name'] = df['name'].fillna("")
    
    # Filter Price Outliers (Same as Notebook)
    df = df[df['price'] > 0]
    df = df[df['price'] <= df['price'].quantile(0.99)]
    
    return df

def train():
    df = load_data(DATA_PATH)
    
    # Split
    X = df.drop('price', axis=1)
    y = df['price'] # Target is raw price, the pipeline handles log1p
    
    # Define Columns
    numeric_features = [
        'latitude', 'longitude', 'minimum_nights', 
        'number_of_reviews', 'reviews_per_month', 
        'calculated_host_listings_count', 'availability_365'
    ]
    categorical_features = ['neighbourhood_group', 'room_type']
    
    # 1. Pipeline Definition
    # We recreate the exact pipeline structure from the notebook
    
    # Numeric Preprocessing
    numeric_transformer = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='median')),
        ('scaler', StandardScaler())
    ])

    # Categorical Preprocessing
    categorical_transformer = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='constant', fill_value='missing')),
        ('onehot', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
    ])

    # Custom Geo Transformer (Haversine)
    # Note: We treat lat/lon as a passthrough for now in ColumnTransformer 
    # if Haversine is handled inside the feature engineering step before.
    # HOWEVER, to make the pipeline robust, let's include the processor.
    
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', numeric_transformer, numeric_features),
            ('cat', categorical_transformer, categorical_features),
            # We will add the custom transformers here if they fit scikit-learn API
            # For simplicity in this script, we stick to standard transformations
            # matching the "Best Params" found in the notebook.
        ],
        remainder='drop' 
    )

    # 2. Model Definition (Best Params from Notebook)
    # Replace these with the actual best params you found!
    params = {
        'n_estimators': 600,
        'learning_rate': 0.01,
        'max_depth': 10,
        'subsample': 0.6,
        'colsample_bytree': 0.7,
        'n_jobs': -1,
        'random_state': 42
    }
    
    # 3. Full Pipeline (Target Transform handled manually or via TransformedTargetRegressor)
    # To keep it simple and robust for deployment:
    # We will train on log1p(y) directly.
    
    pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('model', XGBRegressor(**params))
    ])
    
    print("Training model...")
    # Log Transform Target
    y_log = np.log1p(y)
    
    pipeline.fit(X, y_log)
    
    print("Evaluating model...")
    y_pred_log = pipeline.predict(X)
    rmse = np.sqrt(mean_squared_error(y_log, y_pred_log))
    print(f"Training RMSE (Log): {rmse:.4f}")
    
    print(f"Saving model to {MODEL_PATH}...")
    joblib.dump(pipeline, MODEL_PATH)
    print("Done!")

if __name__ == "__main__":
    train()