
# Cloud Deployment Guide (Google Cloud Run)

This document details the steps to deploy the Airbnb Pricing API to **Google Cloud Run**, a serverless platform that automatically scales containers.

The service is currently live at:
**[https://airbnb-pricing-service-644458477502.us-central1.run.app/docs](https://airbnb-pricing-service-644458477502.us-central1.run.app/docs)**

## Prerequisites

1.  **Google Cloud Account** with billing enabled.
2.  **Google Cloud SDK (`gcloud` CLI)** installed and authorized (`gcloud auth login`).
3.  **Docker** installed locally (optional, but good for testing).

## Deployment Steps

### 1. Project Configuration

Initialize the `gcloud` environment and enable the required APIs (Artifact Registry, Cloud Build, and Cloud Run).

```bash
# Set your GCP Project ID
# (Replace 'predictive-maint-api-2025' with your specific Project ID)
gcloud config set project predictive-maint-api-2025

# Enable necessary APIs
gcloud services enable artifactregistry.googleapis.com \
    cloudbuild.googleapis.com \
    run.googleapis.com
```

### 2. Create Artifact Registry

Create a private Docker repository to store the container images in the `us-central1` region.

```bash
gcloud artifacts repositories create airbnb-repo \
    --repository-format=docker \
    --location=us-central1 \
    --description="Airbnb Pricing Capstone Repository"
```

### 3. Build & Push Docker Image

We use **Google Cloud Build** to build the image remotely. This avoids the need to upload large layers from a local machine and ensures a consistent build environment.

Run this command from the project root:

```bash
gcloud builds submit \
    --tag us-central1-docker.pkg.dev/predictive-maint-api-2025/airbnb-repo/pricing-service:v1 .
```

### 4. Deploy to Cloud Run

Deploy the container as a serverless microservice. We allocate **1Gi of RAM** to ensure the XGBoost model and Pandas dataframes have enough memory during inference.

```bash
gcloud run deploy airbnb-pricing-service \
    --image=us-central1-docker.pkg.dev/predictive-maint-api-2025/airbnb-repo/pricing-service:v1 \
    --platform=managed \
    --region=us-central1 \
    --allow-unauthenticated \
    --memory=1Gi
```

*   `--allow-unauthenticated`: Makes the API publicly accessible (suitable for this portfolio demo).
*   `--memory=1Gi`: Increases memory from the default 512MB to prevent OOM errors.

---

## Testing the Production Service

### 1. Interactive Documentation (Swagger UI)
You can test the API directly in your browser using the auto-generated Swagger UI:
👉 **[Open Swagger UI](https://airbnb-pricing-service-644458477502.us-central1.run.app/docs)**

### 2. Test via cURL
Run the following command in your terminal to get a real price prediction from the cloud:

```bash
curl -X 'POST' \
  'https://airbnb-pricing-service-644458477502.us-central1.run.app/predict' \
  -H 'Content-Type: application/json' \
  -d '{
  "neighbourhood_group": "Manhattan",
  "neighbourhood": "Hell'\''s Kitchen",
  "room_type": "Private room",
  "latitude": 40.76,
  "longitude": -73.99,
  "minimum_nights": 2,
  "availability_365": 150,
  "name": "Cozy Private Room near Times Square"
}'
```

**Expected Response:**
```json
{
  "suggested_price": 135.24
}
```

---

## Teardown (Cleanup)

To avoid incurring ongoing charges for storage or compute, remove the resources when finished.

```bash
# 1. Delete the Cloud Run Service
gcloud run services delete airbnb-pricing-service --region=us-central1

# 2. Delete the Container Images
gcloud artifacts repositories delete airbnb-repo --location=us-central1
```