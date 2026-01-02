import { useParams, Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { ProductCard } from '@/components/ProductCard';
import { ChevronRight } from 'lucide-react';
import { useSubcategory } from '@/hooks/useSubcategory';
import { useSubcategoryProducts } from '@/hooks/useSubcategoryProducts';
import { usePrefetchCategory } from '@/hooks/useCategory';
import { Skeleton } from '@/components/ui/skeleton';

const Subcategory = () => {
  const { categoryName, subCategoryName } = useParams<{ 
    categoryName: string; 
    subCategoryName: string;
  }>();
  
  // Decode the category and subcategory names from URL
  const decodedCategoryName = categoryName ? decodeURIComponent(categoryName) : '';
  const decodedSubCategoryName = subCategoryName ? decodeURIComponent(subCategoryName) : '';
  
  // Use optimized hooks with React Query caching
  const { data: subcategoryData, isLoading: subcategoryLoading } = useSubcategory(
    decodedCategoryName,
    decodedSubCategoryName
  );
  const { data: subcategoryProducts = [], isLoading: productsLoading } = useSubcategoryProducts(
    decodedCategoryName,
    decodedSubCategoryName
  );
  const prefetchCategory = usePrefetchCategory();
  
  const category = subcategoryData?.category || null;
  const subcategory = subcategoryData?.subcategory || null;
  const loading = subcategoryLoading || productsLoading;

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
              <div className="flex items-center gap-2 mb-4">
                <Skeleton className="h-4 w-12" />
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                <Skeleton className="h-4 w-24" />
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                <Skeleton className="h-4 w-32" />
              </div>

              {/* Products Grid Skeleton */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-card border rounded-lg overflow-hidden">
                    <Skeleton className="aspect-square w-full" />
                    <div className="p-4 space-y-2">
                      <Skeleton className="h-5 w-full" />
                      <Skeleton className="h-4 w-3/4" />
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

  if (!subcategory) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 overflow-x-hidden">
            <div className="container px-4 py-6">
              <h1 className="text-2xl font-bold mb-4">Subcategory Not Found</h1>
              <p className="text-muted-foreground mb-4">
                The subcategory "{decodedSubCategoryName}" doesn't exist in {decodedCategoryName}.
              </p>
              <Link to={`/category/${encodeURIComponent(decodedCategoryName)}`}>
                <button className="text-primary hover:underline">Go back to {decodedCategoryName}</button>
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
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
              <Link to="/" className="hover:text-foreground">Home</Link>
              <ChevronRight className="h-4 w-4" />
              <Link 
                to={`/category/${encodeURIComponent(decodedCategoryName)}`} 
                className="hover:text-foreground"
                onMouseEnter={() => decodedCategoryName && prefetchCategory(decodedCategoryName)}
              >
                {decodedCategoryName}
              </Link>
              <ChevronRight className="h-4 w-4" />
              <span className="text-foreground font-medium">{decodedSubCategoryName}</span>
            </div>

            {/* Products Grid */}
            {subcategoryProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {subcategoryProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg mb-4">
                  No products found in this subcategory.
                </p>
                <Link to={`/category/${encodeURIComponent(decodedCategoryName)}`}>
                  <button className="text-primary hover:underline">
                    Browse other subcategories
                  </button>
                </Link>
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

export default Subcategory;

