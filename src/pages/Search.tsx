import { useSearchParams, Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { ProductCard } from '@/components/ProductCard';
import { ChevronRight, Search as SearchIcon } from 'lucide-react';
import { useSearch } from '@/hooks/useSearch';
import { Skeleton } from '@/components/ui/skeleton';

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const { data, isLoading } = useSearch(query);
  
  const products = data?.products || [];
  const subcategories = data?.subcategories || [];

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
              <span className="text-foreground font-medium">Search</span>
            </div>

            {/* Search Query Display */}
            {query && (
              <div className="mb-6">
                <h1 className="text-2xl font-bold mb-2">
                  Search Results for "{query}"
                </h1>
                <p className="text-muted-foreground">
                  Found {products.length} product{products.length !== 1 ? 's' : ''} and {subcategories.length} subcategor{subcategories.length !== 1 ? 'ies' : 'y'}
                </p>
              </div>
            )}

            {/* Loading State */}
            {isLoading && (
              <>
                <div className="mb-6">
                  <Skeleton className="h-8 w-64 mb-2" />
                  <Skeleton className="h-4 w-96" />
                </div>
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
              </>
            )}

            {/* No Query State */}
            {!query && !isLoading && (
              <div className="text-center py-12">
                <SearchIcon className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-2xl font-bold mb-2">Search Products & Subcategories</h2>
                <p className="text-muted-foreground">
                  Enter a search term in the search bar above to find products and subcategories.
                </p>
              </div>
            )}

            {/* Results */}
            {query && !isLoading && (
              <>
                {/* Subcategories Section */}
                {subcategories.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-xl font-semibold mb-4">Subcategories</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {subcategories.map((subcategory) => (
                        <Link
                          key={subcategory.id}
                          to={`/category/${encodeURIComponent(subcategory.categoryName)}/${encodeURIComponent(subcategory.name)}`}
                          className="bg-card border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                        >
                          {subcategory.image ? (
                            <div className="aspect-square w-full overflow-hidden bg-muted">
                              <img
                                src={subcategory.image}
                                alt={subcategory.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="aspect-square w-full bg-muted flex items-center justify-center">
                              <SearchIcon className="h-12 w-12 text-muted-foreground" />
                            </div>
                          )}
                          <div className="p-4">
                            <h3 className="font-semibold text-sm mb-1 line-clamp-1">
                              {subcategory.name}
                            </h3>
                            <p className="text-xs text-muted-foreground line-clamp-1">
                              {subcategory.categoryName}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Products Section */}
                {products.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold mb-4">Products</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                      ))}
                    </div>
                  </div>
                )}

                {/* No Results */}
                {products.length === 0 && subcategories.length === 0 && (
                  <div className="text-center py-12">
                    <SearchIcon className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                    <h2 className="text-2xl font-bold mb-2">No results found</h2>
                    <p className="text-muted-foreground mb-4">
                      We couldn't find any products or subcategories matching "{query}".
                    </p>
                    <Link to="/">
                      <button className="text-primary hover:underline">
                        Browse all products
                      </button>
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      <CartSidebar />
      <FloatingCartSummary />
    </div>
  );
};

export default Search;

