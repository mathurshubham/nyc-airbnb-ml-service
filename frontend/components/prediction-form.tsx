import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, DollarSign, Check } from 'lucide-react';

import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select } from './ui/select';
import { Slider } from './ui/slider';
import { useToast } from './ui/use-toast';
import { PredictionResponse, NeighbourhoodGroup } from '../types';
import { PRESETS, NYC_NEIGHBORHOODS, PresetData } from '../data/nyc-presets';

// Schema Definition
const formSchema = z.object({
  neighbourhood_group: z.string().min(1, "Borough is required"),
  neighbourhood: z.string().min(1, "Neighbourhood is required"),
  room_type: z.string().min(1, "Room type is required"),
  latitude: z.number().min(40.4).max(41.0),
  longitude: z.number().min(-74.3).max(-73.6),
  minimum_nights: z.number().min(1),
  availability_365: z.number().min(0).max(365),
  number_of_reviews: z.number().min(0),
  name: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function PredictionForm() {
  const [predictedPrice, setPredictedPrice] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      neighbourhood_group: "",
      neighbourhood: "",
      room_type: "Entire home/apt",
      latitude: 40.7549,
      longitude: -73.9840,
      minimum_nights: 1,
      availability_365: 180,
      number_of_reviews: 0,
      name: ""
    }
  });

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = form;
  
  const selectedBorough = watch("neighbourhood_group") as NeighbourhoodGroup;
  const availability = watch("availability_365");

  // Get available neighborhoods based on selected borough
  const availableNeighborhoods = selectedBorough && NYC_NEIGHBORHOODS[selectedBorough] 
    ? NYC_NEIGHBORHOODS[selectedBorough] 
    : [];

  const handleNeighborhoodChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const neighborhoodName = e.target.value;
    setValue("neighbourhood", neighborhoodName);
    setActivePreset(null); // Clear preset highlight if user modifies form
    
    // Find and set coords
    const locationData = availableNeighborhoods.find(n => n.label === neighborhoodName);
    if (locationData) {
      setValue("latitude", locationData.lat);
      setValue("longitude", locationData.lng);
    }
  };

  const applyPreset = (preset: PresetData) => {
    reset(preset.data);
    setActivePreset(preset.id);
    setPredictedPrice(null);
    toast({
      title: "Scenario Loaded",
      description: `Loaded settings for ${preset.name}`,
    });
  };

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    setPredictedPrice(null);

    try {
      // Changed from full URL to local proxy path '/api/predict'
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error(`API Error: ${response.statusText}`);

      const result: PredictionResponse = await response.json();
      setPredictedPrice(result.suggested_price);
      
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Prediction Failed",
        description: "Could not connect to the pricing service. Please check your connection or CORS settings.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Scenario Selector (Presets) */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={(e) => { e.preventDefault(); applyPreset(preset); }}
            className={`
              flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-all duration-200
              ${activePreset === preset.id 
                ? 'bg-primary/10 border-primary ring-1 ring-primary text-primary' 
                : 'bg-white border-slate-200 hover:border-primary/50 hover:bg-slate-50 text-slate-600'}
            `}
          >
            <div className={`mb-2 ${activePreset === preset.id ? 'text-primary' : 'text-slate-400'}`}>
              {preset.icon}
            </div>
            <span className="text-xs font-semibold leading-tight">{preset.name}</span>
          </button>
        ))}
      </div>

      <Card className="shadow-lg border-t-4 border-t-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-6 w-6 text-green-600" />
            Pricing Dashboard
          </CardTitle>
          <CardDescription>
            Customize your listing details below to generate a real-time price prediction.
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Section 2: Location (Left Column - 5 cols) */}
              <div className="lg:col-span-5 space-y-4 lg:border-r lg:pr-6">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">Location Details</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="neighbourhood_group">Borough</Label>
                  <Select 
                    {...register("neighbourhood_group")} 
                    onChange={(e) => {
                      register("neighbourhood_group").onChange(e); 
                      setValue("neighbourhood", ""); 
                      setActivePreset(null);
                    }}
                  >
                    <option value="" disabled>Select Borough</option>
                    {Object.keys(NYC_NEIGHBORHOODS).map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </Select>
                  {errors.neighbourhood_group && <span className="text-xs text-red-500">{errors.neighbourhood_group.message}</span>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="neighbourhood">Neighborhood</Label>
                  <Select 
                    {...register("neighbourhood")}
                    onChange={handleNeighborhoodChange}
                    disabled={!selectedBorough}
                    className={!selectedBorough ? "opacity-50 cursor-not-allowed" : ""}
                  >
                     <option value="" disabled>
                      {!selectedBorough ? "Select a Borough first" : "Search Neighborhood..."}
                    </option>
                    {availableNeighborhoods.map((n) => (
                      <option key={n.label} value={n.label}>
                        {n.label}
                      </option>
                    ))}
                  </Select>
                  <p className="text-[10px] text-muted-foreground pt-1">
                    * Coordinates automatically set based on selection
                  </p>
                  {errors.neighbourhood && <span className="text-xs text-red-500">{errors.neighbourhood.message}</span>}
                </div>

                {/* Hidden Lat/Lon */}
                <input type="hidden" {...register("latitude", { valueAsNumber: true })} />
                <input type="hidden" {...register("longitude", { valueAsNumber: true })} />
              </div>

              {/* Section 3: Details (Right Column - 7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                 <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">Listing Specifics</h3>

                 <div className="space-y-2">
                  <Label htmlFor="name">Listing Title</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. Sunny Loft with Views" 
                    {...register("name")} 
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="room_type">Room Type</Label>
                    <Select {...register("room_type")}>
                      <option value="Entire home/apt">Entire home/apt</option>
                      <option value="Private room">Private room</option>
                      <option value="Shared room">Shared room</option>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="minimum_nights">Minimum Nights</Label>
                    <Input 
                      id="minimum_nights" 
                      type="number" 
                      {...register("minimum_nights", { valueAsNumber: true })} 
                    />
                  </div>
                </div>

                 <div className="space-y-2">
                    <Label htmlFor="number_of_reviews">Total Reviews</Label>
                    <Input 
                      id="number_of_reviews" 
                      type="number" 
                      {...register("number_of_reviews", { valueAsNumber: true })} 
                    />
                  </div>

                <div className="space-y-3 pt-2">
                   <div className="flex justify-between items-center">
                      <Label>Availability (Days/Year)</Label>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {availability} days
                      </span>
                   </div>
                   <Slider 
                     value={[availability]} 
                     max={365} 
                     step={1}
                     onValueChange={(val) => setValue("availability_365", val[0])} 
                   />
                </div>
              </div>

            </div>

            {/* Submit Action */}
            <div className="pt-6 border-t mt-4">
               <Button type="submit" size="lg" className="w-full text-lg h-14 font-bold shadow-md hover:shadow-lg transition-all" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Crunching Numbers...
                  </>
                ) : (
                  "Predict Price"
                )}
              </Button>
            </div>

            {/* Results Banner */}
            {predictedPrice !== null && (
              <div className="animate-in fade-in slide-in-from-top-4 duration-500 mt-4 rounded-lg bg-green-600 text-white p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                   <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center">
                      <Check className="h-6 w-6 text-white" />
                   </div>
                   <div>
                      <h4 className="text-lg font-bold">Prediction Complete</h4>
                      <p className="text-green-100 text-sm">Based on current market trends for {selectedBorough}</p>
                   </div>
                </div>
                <div className="text-center md:text-right bg-white/10 rounded-lg px-6 py-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-green-100 block">Suggested Rate</span>
                  <div className="text-4xl font-extrabold tracking-tight">
                    ${predictedPrice.toFixed(0)}
                    <span className="text-lg font-medium opacity-80 ml-1">/night</span>
                  </div>
                </div>
              </div>
            )}

          </form>
        </CardContent>
      </Card>
    </div>
  );
}