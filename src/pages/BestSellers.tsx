import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { ProductCard } from '@/components/ProductCard';
import { useBestSellers } from '@/hooks/useProducts';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { TrendingUp, Loader2 } from 'lucide-react';

const BestSellers = () => {
  // Use dedicated hook that queries database with WHERE best_seller = TRUE
  // No client-side filtering - backend handles all filtering
  const { products: bestSellerProducts, loading } = useBestSellers();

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
              <span className="text-foreground">/ Best Sellers</span>
            </div>

            {/* Page Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="h-8 w-8 text-primary" />
                <div>
                  <h1 className="text-3xl font-bold">🔥 Best Sellers</h1>
                  <p className="text-muted-foreground">
                    {bestSellerProducts.length} {bestSellerProducts.length === 1 ? 'product' : 'products'} most loved by customers
                  </p>
                </div>
              </div>
            </div>

            {/* Best Seller Products */}
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-3 text-muted-foreground">Loading products...</span>
              </div>
            ) : bestSellerProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {bestSellerProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <TrendingUp className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">No best sellers found</h2>
                <p className="text-muted-foreground mb-6">
                  Check back later for trending products
                </p>
                <Link to="/">
                  <Button>Continue Shopping</Button>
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

export default BestSellers;

