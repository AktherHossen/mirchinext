import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { HeroSlider } from '@/components/HeroSlider';
import { ProductCard } from '@/components/ProductCard';
import { useProducts, useBestSellers, useOffers } from '@/hooks/useProducts';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';

const Index = () => {
  console.log("Index component rendering...");
  
  const { products, loading, error } = useProducts();
  // Use backend query for best sellers - no client-side filtering
  const { products: bestSellerProducts } = useBestSellers();
  // Use backend query for offers - no client-side filtering
  const { products: offersProducts } = useOffers();
  const featuredProducts = bestSellerProducts.slice(0, 8); // Only slice for display limit, no filtering
  const dealsProducts = offersProducts.slice(0, 4); // Show offers products in Flash Deals

  console.log("Index - products:", products?.length || 0, "loading:", loading, "error:", error);

  // Show error state if there's an error
  if (error) {
    console.error("Error loading products:", error);
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 overflow-x-hidden">
          <div className="container px-4 py-6 space-y-8">
            {/* Hero Slider */}
            <HeroSlider />

            {/* Flash Deals */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold">⚡ Flash Deals</h2>
                  <p className="text-muted-foreground">Limited time offers</p>
                </div>
                <Link to="/offers">
                  <Button variant="ghost">
                    View All <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {loading ? (
                  <div className="col-span-full text-center py-8 text-muted-foreground">Loading products...</div>
                ) : dealsProducts.length > 0 ? (
                  dealsProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))
                ) : (
                  <div className="col-span-full text-center py-8 text-muted-foreground">No deals available at the moment.</div>
                )}
              </div>
            </section>

            {/* Best Sellers */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold">🔥 Best Sellers</h2>
                  <p className="text-muted-foreground">Most loved by customers</p>
                </div>
                <Link to="/best-sellers">
                  <Button variant="ghost">
                    View All <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {loading ? (
                  <div className="col-span-full text-center py-8 text-muted-foreground">Loading products...</div>
                ) : featuredProducts.length > 0 ? (
                  featuredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))
                ) : (
                  <div className="col-span-full text-center py-8 text-muted-foreground">No best sellers available at the moment.</div>
                )}
              </div>
            </section>

            {/* Newsletter */}
            <section className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl p-8 text-center">
              <h2 className="text-2xl font-bold mb-2">Subscribe to Our Newsletter</h2>
              <p className="text-muted-foreground mb-6">
                Get exclusive deals and updates delivered to your inbox
              </p>
              <div className="flex max-w-md mx-auto gap-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 rounded-lg border bg-background"
                />
                <Button className="bg-secondary hover:bg-secondary/90">
                  Subscribe
                </Button>
              </div>
            </section>
          </div>

          {/* Footer */}
          <footer className="border-t mt-12 py-8">
            <div className="container px-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div>
                  <img 
                    src="/mirchicart-logo.png" 
                    alt="MIRCHICART" 
                    className="h-8 w-auto object-contain mb-4"
                  />
                  <p className="text-sm text-muted-foreground">
                    Your one-stop shop for fresh groceries and daily essentials.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-4">Quick Links</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li><Link to="/about">About Us</Link></li>
                    <li><Link to="/contact">Contact</Link></li>
                    <li><Link to="/terms">Terms & Conditions</Link></li>
                    <li><Link to="/privacy">Privacy Policy</Link></li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-4">Customer Service</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li><Link to="/help">Help Center</Link></li>
                    <li><Link to="/returns">Returns</Link></li>
                    <li><Link to="/shipping">Shipping Info</Link></li>
                    <li><Link to="/track">Track Order</Link></li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-4">Contact Us</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>📞 +49 30 12345678</li>
                    <li>📧 support@mirchicart.de</li>
                    <li>📍 Berlin, Germany</li>
                  </ul>
                </div>
              </div>
              <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
                © 2024 MIRCHICART. All rights reserved.
              </div>
            </div>
          </footer>
        </main>
      </div>

      <CartSidebar />
      <FloatingCartSummary />
    </div>
  );
};

export default Index;
