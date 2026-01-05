# src/ml/features.py
import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin

class HaversineDistanceTransformer(BaseEstimator, TransformerMixin):
    """
    Calculates the Haversine distance between a listing's coordinates
    and a central reference point (default: Times Square, NYC).
    """
    def __init__(self, center_lat=40.7580, center_long=-73.9855):
        self.center_lat = center_lat
        self.center_long = center_long

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        X = X.copy()
        # Ensure inputs are in radians
        lat1 = np.radians(X['latitude'])
        lon1 = np.radians(X['longitude'])
        lat2 = np.radians(self.center_lat)
        lon2 = np.radians(self.center_long)

        # Haversine formula
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        a = np.sin(dlat / 2.0)**2 + np.cos(lat1) * np.cos(lat2) * np.sin(dlon / 2.0)**2
        c = 2 * np.arcsin(np.sqrt(a))
        
        # Earth radius in km (6371)
        distance = 6371 * c
        
        return distance.values.reshape(-1, 1)

class Log1pTransformer(BaseEstimator, TransformerMixin):
    """
    Applies np.log1p to the target variable to stabilize variance.
    Useful for price prediction.
    """
    def fit(self, X, y=None):
        return self

    def transform(self, X):
        # Expecting X to be a pandas Series or numpy array
        return np.log1p(X)

    def inverse_transform(self, X):
        return np.expm1(X)