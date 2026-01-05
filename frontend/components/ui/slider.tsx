import * as React from "react"
import { cn } from "../../lib/utils"

// Simplified version of Shadcn slider using native input type=range for portability
// while maintaining the look and feel via Tailwind classes.

interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  value: number[];
  onValueChange: (value: number[]) => void;
  max?: number;
  step?: number;
}

const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  ({ className, value, onValueChange, max = 100, step = 1, ...props }, ref) => {
    
    const val = value[0] || 0;
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onValueChange([parseFloat(e.target.value)]);
    };

    return (
      <div className={cn("relative flex w-full touch-none select-none items-center", className)}>
         <input
          type="range"
          min={0}
          max={max}
          step={step}
          value={val}
          onChange={handleChange}
          ref={ref}
          className="h-2 w-full cursor-pointer appearance-none rounded-full bg-secondary accent-primary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
          {...props}
        />
      </div>
    )
  }
)
Slider.displayName = "Slider"

export { Slider }