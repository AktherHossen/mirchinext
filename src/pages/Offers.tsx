import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { ProductCard } from '@/components/ProductCard';
import { useOffers } from '@/hooks/useProducts';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tag, Loader2 } from 'lucide-react';

const Offers = () => {
  // Use dedicated hook that queries database with WHERE is_offer = TRUE
  // No client-side filtering - backend handles all filtering
  const { products: offersProducts, loading } = useOffers();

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
              <span className="text-foreground">/ Offers & Deals</span>
            </div>

            {/* Page Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-2">
                <Tag className="h-8 w-8 text-secondary" />
                <div>
                  <h1 className="text-3xl font-bold">⚡ Offers & Deals</h1>
                  <p className="text-muted-foreground">
                    {offersProducts.length} {offersProducts.length === 1 ? 'product' : 'products'} on special offer
                  </p>
                </div>
              </div>
            </div>

            {/* Deals Products */}
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-3 text-muted-foreground">Loading products...</span>
              </div>
            ) : offersProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {offersProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Tag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">No offers available</h2>
                <p className="text-muted-foreground mb-6">
                  Check back later for amazing deals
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

export default Offers;

