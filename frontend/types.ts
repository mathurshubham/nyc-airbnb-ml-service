export type NeighbourhoodGroup = 
  | "Manhattan"
  | "Brooklyn"
  | "Queens"
  | "Bronx"
  | "Staten Island";

export type RoomType = 
  | "Entire home/apt"
  | "Private room"
  | "Shared room";

export interface PredictionRequest {
  neighbourhood_group: string;
  neighbourhood: string;
  room_type: string;
  latitude: number;
  longitude: number;
  minimum_nights: number;
  availability_365: number;
  number_of_reviews: number;
  name?: string;
}

export interface PredictionResponse {
  suggested_price: number;
}
