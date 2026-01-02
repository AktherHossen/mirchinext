import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { CategoryData } from '@/hooks/useCategory';

interface CategoryHeroSliderProps {
  category: CategoryData;
}

// Category-specific slides - can be customized per category
const getCategorySlides = (category: CategoryData) => {
  const categoryName = category.name.toLowerCase();
  
  // Use banner image from database if available
  if (category.banner_image) {
    return [
      {
        id: 1,
        image: category.banner_image,
      },
    ];
  }
  
  // Fallback: Rice category gets the rice banner (for backward compatibility)
  if (categoryName === 'rice') {
    return [
      {
        id: 1,
        image: '/rice-banner.jpg',
      },
    ];
  }
  
  // Default: No image for other categories without banner
  return [];
};

export const CategoryHeroSlider = ({ category }: CategoryHeroSliderProps) => {
  const slides = getCategorySlides(category);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    // Only auto-rotate if there are multiple slides
    if (slides.length <= 1) return;
    
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  // Don't show navigation if only one slide
  const showNavigation = slides.length > 1;

  // Don't render if no slides
  if (slides.length === 0) {
    return null;
  }

  return (
    <div className="relative w-full h-[200px] md:h-[300px] overflow-hidden rounded-xl mb-2">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={cn(
            "absolute inset-0 transition-opacity duration-500",
            index === currentSlide ? "opacity-100" : "opacity-0"
          )}
        >
          <img
            src={slide.image}
            alt={category.name}
            className="w-full h-full object-cover object-center"
            onError={(e) => {
              console.error('Failed to load category hero image:', slide.image);
              // Fallback to gradient only
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      ))}

      {/* Navigation Buttons - only show if multiple slides */}
      {showNavigation && (
        <>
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
        </>
      )}
    </div>
  );
};

