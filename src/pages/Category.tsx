import { useParams, Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { CategoryHeroSlider } from '@/components/CategoryHeroSlider';
import { ChevronRight } from 'lucide-react';
import { useCategory } from '@/hooks/useCategory';
import { usePrefetchSubcategory } from '@/hooks/useSubcategory';
import { Skeleton } from '@/components/ui/skeleton';

const Category = () => {
  const { categoryName } = useParams<{ categoryName: string }>();
  
  // Decode the category name from URL (handle spaces and special characters)
  const decodedCategoryName = categoryName ? decodeURIComponent(categoryName) : '';
  const { data: categoryData, isLoading: loading } = useCategory(decodedCategoryName);
  const prefetchSubcategory = usePrefetchSubcategory();
  
  const category = categoryData || null;
  const subcategories = categoryData?.subcategories || [];

  // Debug: Log subcategories data
  if (subcategories.length > 0) {
    console.log('Subcategories data:', subcategories.map(sub => ({ 
      name: sub.name, 
      image: sub.image,
      hasImage: !!sub.image 
    })));
  }

  // Get subcategory image with fallback
  const getSubCategoryImage = (subCategory: { image?: string; name: string }) => {
    // Use image from database if available
    if (subCategory.image) {
      console.log(`Using image for ${subCategory.name}:`, subCategory.image);
      return subCategory.image;
    }
    // Fallback to Unsplash placeholder
    const searchQuery = encodeURIComponent(subCategory.name.toLowerCase());
    const fallbackUrl = `https://source.unsplash.com/400x300/?${searchQuery}`;
    console.log(`No image for ${subCategory.name}, using fallback:`, fallbackUrl);
    return fallbackUrl;
  };

  // Show skeleton while loading for better perceived performance
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 overflow-x-hidden">
            <div className="container px-4 py-6">
              {/* Breadcrumb Skeleton */}
              <div className="flex items-center gap-2 mb-6">
                <Skeleton className="h-4 w-12" />
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                <Skeleton className="h-4 w-24" />
              </div>

              {/* Category Hero Slider Skeleton */}
              <Skeleton className="w-full h-[200px] md:h-[300px] rounded-xl mb-6" />

              {/* Subcategories Grid Skeleton */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-card border rounded-lg overflow-hidden">
                    <Skeleton className="aspect-square w-full" />
                    <div className="p-4">
                      <Skeleton className="h-6 w-3/4 mx-auto" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </main>
        </div>
        <CartSidebar />
        <FloatingCartSummary />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 overflow-x-hidden">
            <div className="container px-4 py-6">
              <h1 className="text-2xl font-bold mb-4">Category Not Found</h1>
              <p className="text-muted-foreground mb-4">
                The category "{decodedCategoryName}" doesn't exist.
              </p>
              <Link to="/">
                <button className="text-primary hover:underline">Go back to home</button>
              </Link>
            </div>
          </main>
        </div>
        <CartSidebar />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 overflow-x-hidden">
          <div className="container px-4 py-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <Link to="/" className="hover:text-foreground">Home</Link>
              <ChevronRight className="h-4 w-4" />
              <span className="text-foreground">{category.name}</span>
            </div>

            {/* Category Hero Slider */}
            <CategoryHeroSlider category={category} />

            {/* Subcategories Grid */}
            {subcategories.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {subcategories.map((subCategory) => (
                  <Link
                    key={subCategory.id}
                    to={`/category/${encodeURIComponent(category.name)}/${encodeURIComponent(subCategory.name)}`}
                    className="group"
                    onMouseEnter={() => prefetchSubcategory(category.name, subCategory.name)}
                  >
                    <div className="bg-card border rounded-lg overflow-hidden transition-all hover:shadow-lg hover:scale-105">
                      {/* Subcategory Image */}
                      <div className="relative aspect-square overflow-hidden bg-muted">
                        <img
                          src={getSubCategoryImage(subCategory)}
                          alt={subCategory.name}
                          className="h-full w-full object-cover transition-transform group-hover:scale-110"
                          onError={(e) => {
                            // Fallback to a generic grocery image if the specific image fails
                            (e.target as HTMLImageElement).src = `https://source.unsplash.com/400x300/?grocery`;
                          }}
                        />
                      </div>

                      {/* Subcategory Info */}
                      <div className="p-4 text-center">
                        <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                          {subCategory.name}
                        </h3>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">
                  No subcategories found for this category.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>

      <CartSidebar />
      <FloatingCartSummary />
    </div>
  );
};

export default Category;

