import React from 'react';
import { PredictionForm } from './components/prediction-form';
import { Toaster } from './components/ui/toaster';
import { Building2 } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            NYC Airbnb Price Predictor
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Leverage machine learning to estimate the nightly rate of your Airbnb listing based on neighborhood, room type, and amenities.
          </p>
        </div>

        {/* Main Content */}
        <div className="flex justify-center">
          <PredictionForm />
        </div>
      </div>
      <Toaster />
    </div>
  );
}