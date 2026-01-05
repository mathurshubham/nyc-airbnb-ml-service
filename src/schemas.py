from pydantic import BaseModel, Field
from typing import Optional, Literal

class AirbnbListing(BaseModel):
    # Categorical
    neighbourhood_group: Literal['Bronx', 'Brooklyn', 'Manhattan', 'Queens', 'Staten Island']
    neighbourhood: str
    room_type: Literal['Private room', 'Entire home/apt', 'Shared room']
    
    # Numerical
    latitude: float = Field(..., ge=40.4, le=41.0, description="NYC Latitude bounds")
    longitude: float = Field(..., ge=-74.3, le=-73.7, description="NYC Longitude bounds")
    minimum_nights: int = Field(..., gt=0)
    number_of_reviews: int = Field(default=0)
    reviews_per_month: float = Field(default=0.0)
    calculated_host_listings_count: int = Field(default=1)
    availability_365: int = Field(default=0, ge=0, le=365)
    
    # Text (Optional)
    name: str = Field(default="")

    class Config:
        json_schema_extra = {
            "example": {
                "neighbourhood_group": "Brooklyn",
                "neighbourhood": "Williamsburg",
                "room_type": "Entire home/apt",
                "latitude": 40.7128,
                "longitude": -73.9619,
                "minimum_nights": 2,
                "number_of_reviews": 10,
                "reviews_per_month": 0.5,
                "calculated_host_listings_count": 1,
                "availability_365": 100,
                "name": "Luxury Loft with City Views"
            }
        }

class PredictionResponse(BaseModel):
    suggested_price: float