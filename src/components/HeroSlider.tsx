import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

const slides = [
  {
    id: 1,
    title: '50% OFF on Fresh Fruits',
    subtitle: 'Limited time offer on all seasonal fruits',
    bgColor: 'from-emerald-500/20 to-green-500/20',
    image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800',
  },
  {
    id: 2,
    title: 'Free Delivery Over €39',
    subtitle: 'Get your groceries delivered to your doorstep',
    bgColor: 'from-green-500/20 to-emerald-500/20',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800',
  },
  {
    id: 3,
    title: 'Fresh Organic Vegetables',
    subtitle: 'Farm-fresh produce delivered daily',
    bgColor: 'from-green-500/20 to-emerald-500/20',
    image: 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?w=800',
  },
];

export const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="relative w-full h-[300px] md:h-[400px] overflow-hidden rounded-xl">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={cn(
            "absolute inset-0 transition-opacity duration-500",
            index === currentSlide ? "opacity-100" : "opacity-0"
          )}
        >
          <div
            className={cn(
              "absolute inset-0 bg-gradient-to-r",
              slide.bgColor
            )}
          />
          <img
            src={slide.image}
            alt={slide.title}
            className="absolute inset-0 w-full h-full object-cover mix-blend-overlay"
          />
          <div className="relative h-full flex flex-col justify-center px-8 md:px-16">
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-2">
              {slide.title}
            </h2>
            <p className="text-lg md:text-xl text-foreground/80 mb-6">
              {slide.subtitle}
            </p>
            <Button className="w-fit bg-secondary hover:bg-secondary/90" size="lg">
              Shop Now
            </Button>
          </div>
        </div>
      ))}

      {/* Navigation Buttons */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm hover:bg-background"
        onClick={goToPrevious}
      >
        <ChevronLeft className="h-6 w-6" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm hover:bg-background"
        onClick={goToNext}
      >
        <ChevronRight className="h-6 w-6" />
      </Button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            className={cn(
              "w-2 h-2 rounded-full transition-all",
              index === currentSlide
                ? "bg-primary w-8"
                : "bg-primary/30"
            )}
            onClick={() => setCurrentSlide(index)}
          />
        ))}
      </div>
    </div>
  );
};
