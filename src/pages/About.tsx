import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Truck, Shield } from 'lucide-react';

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 overflow-x-hidden">
          <div className="container px-4 py-8 max-w-4xl">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <Link to="/" className="hover:text-foreground">Home</Link>
              <span>/</span>
              <span className="text-foreground">About Us</span>
            </div>

            {/* Page Header */}
            <div className="mb-12 text-center">
              <h1 className="text-4xl font-bold mb-4">About MIRCHICART</h1>
              <p className="text-xl text-muted-foreground">
                Your trusted partner for fresh groceries and daily essentials
              </p>
            </div>

            {/* Main Content */}
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-bold mb-4">Our Story</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  MIRCHICART was founded with a simple mission: to bring fresh, high-quality groceries 
                  directly to your doorstep. We understand the importance of fresh ingredients in your 
                  daily meals and strive to make grocery shopping convenient, affordable, and enjoyable.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Since our inception, we've been committed to sourcing the best products from trusted 
                  suppliers, ensuring that every item you receive meets our high standards for quality 
                  and freshness.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">Our Values</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="flex gap-4">
                    <Heart className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-2">Quality First</h3>
                      <p className="text-muted-foreground text-sm">
                        We never compromise on quality. Every product is carefully selected and checked 
                        before it reaches you.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <ShoppingBag className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-2">Customer Satisfaction</h3>
                      <p className="text-muted-foreground text-sm">
                        Your happiness is our priority. We're always here to help and ensure you have 
                        the best shopping experience.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <Truck className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-2">Fast Delivery</h3>
                      <p className="text-muted-foreground text-sm">
                        We understand you need your groceries quickly. That's why we offer fast and 
                        reliable delivery services.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <Shield className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-2">Trust & Transparency</h3>
                      <p className="text-muted-foreground text-sm">
                        We believe in building trust through transparency. Clear pricing, honest 
                        communication, and reliable service.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">Why Choose Us?</h2>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary">✓</span>
                    <span>Wide selection of fresh produce, groceries, and daily essentials</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">✓</span>
                    <span>Competitive prices with regular deals and discounts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">✓</span>
                    <span>Free shipping on orders above €39</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">✓</span>
                    <span>Secure payment options</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">✓</span>
                    <span>Easy returns and refunds</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">✓</span>
                    <span>24/7 customer support</span>
                  </li>
                </ul>
              </section>

              <section className="bg-muted rounded-lg p-6">
                <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
                <p className="text-muted-foreground mb-4">
                  Have questions or feedback? We'd love to hear from you!
                </p>
                <div className="space-y-2 text-muted-foreground">
                  <p>📞 Phone: +49 30 12345678</p>
                  <p>📧 Email: support@mirchicart.de</p>
                  <p>📍 Address: Berlin, Germany</p>
                </div>
                <Link to="/contact">
                  <button className="mt-4 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
                    Get in Touch
                  </button>
                </Link>
              </section>
            </div>
          </div>
        </main>
      </div>

      <CartSidebar />
      <FloatingCartSummary />
    </div>
  );
};

export default About;
























