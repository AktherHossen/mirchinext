import { useState, useEffect, useRef } from 'react';
import { ShoppingBag } from 'lucide-react';
import { useStore } from '@/lib/store';
import { Button } from './ui/button';
import { cn, formatEuro } from '@/lib/utils';

// Rolling Counter Component for numbers
const RollingCounter = ({ targetValue, duration = 600 }: { targetValue: number; duration?: number }) => {
  const [displayValue, setDisplayValue] = useState(targetValue);
  const prevValueRef = useRef(targetValue);

  useEffect(() => {
    if (targetValue !== prevValueRef.current) {
      const startValue = prevValueRef.current;
      const difference = targetValue - startValue;
      const steps = Math.abs(difference);
      const stepDuration = steps > 0 ? Math.max(duration / steps, 20) : duration;
      let currentStep = 0;

      const interval = setInterval(() => {
        currentStep++;
        const progress = currentStep / steps;
        // Ease out function for smooth animation
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        
        if (difference > 0) {
          setDisplayValue(Math.min(Math.round(startValue + difference * easedProgress), targetValue));
        } else {
          setDisplayValue(Math.max(Math.round(startValue + difference * easedProgress), targetValue));
        }

        if (currentStep >= steps) {
          setDisplayValue(targetValue);
          clearInterval(interval);
          prevValueRef.current = targetValue;
        }
      }, stepDuration);

      return () => clearInterval(interval);
    } else {
      setDisplayValue(targetValue);
    }
  }, [targetValue, duration]);

  return <span>{displayValue}</span>;
};

// Rolling Counter Component for currency (formatted numbers)
const RollingCurrency = ({ targetValue, duration = 800 }: { targetValue: number; duration?: number }) => {
  const [displayValue, setDisplayValue] = useState(targetValue);
  const prevValueRef = useRef(targetValue);

  useEffect(() => {
    if (targetValue !== prevValueRef.current) {
      const startValue = prevValueRef.current;
      const difference = targetValue - startValue;
      const steps = Math.max(Math.abs(difference) * 10, 30); // More steps for smoother currency animation
      const stepDuration = duration / steps;
      let currentStep = 0;

      const interval = setInterval(() => {
        currentStep++;
        const progress = currentStep / steps;
        // Ease out function for smooth animation
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        
        const currentValue = startValue + difference * easedProgress;
        setDisplayValue(currentValue);

        if (currentStep >= steps) {
          setDisplayValue(targetValue);
          clearInterval(interval);
          prevValueRef.current = targetValue;
        }
      }, stepDuration);

      return () => clearInterval(interval);
    } else {
      setDisplayValue(targetValue);
    }
  }, [targetValue, duration]);

  return <span>{formatEuro(displayValue)}</span>;
};

export const FloatingCartSummary = () => {
  const { cart, getCartTotal, setCartOpen } = useStore();
  const total = getCartTotal();
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (itemCount === 0) return null;

  return (
    <div className="fixed right-4 bottom-20 z-40">
      <Button
        onClick={() => setCartOpen(true)}
        className={cn(
          "bg-slate-600/95 hover:bg-slate-700 text-white shadow-xl rounded-lg px-4 py-3 flex items-center gap-3",
          "backdrop-blur-sm border border-slate-500/50 transition-all duration-200 hover:scale-105 hover:shadow-2xl"
        )}
      >
        <ShoppingBag className="h-5 w-5" />
        <div className="text-left">
          <div className="text-xs text-slate-100 opacity-95">
            <RollingCounter targetValue={itemCount} /> {itemCount === 1 ? 'ITEM' : 'ITEMS'}
          </div>
          <div className="text-sm font-bold text-white">
            <RollingCurrency targetValue={total} />
          </div>
        </div>
      </Button>
    </div>
  );
};





