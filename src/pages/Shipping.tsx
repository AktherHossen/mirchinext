import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { Link } from 'react-router-dom';
import { Truck, Package, Clock, MapPin, CheckCircle } from 'lucide-react';

const Shipping = () => {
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
              <span className="text-foreground">Shipping Info</span>
            </div>

            {/* Page Header */}
            <div className="mb-12">
              <h1 className="text-4xl font-bold mb-4">Shipping Information</h1>
              <p className="text-xl text-muted-foreground">
                Fast and reliable delivery to your doorstep
              </p>
            </div>

            {/* Shipping Options */}
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-bold mb-6">Delivery Options</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-card border rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Truck className="h-8 w-8 text-primary" />
                      <h3 className="text-xl font-semibold">Standard Delivery</h3>
                    </div>
                    <p className="text-muted-foreground mb-4">
                      Free on orders above €39. Delivery within 3-4 business days.
                    </p>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                        <span>3-4 business days</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                        <span>Free for orders €39+</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                        <span>€4.99 for orders below €39</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-card border rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Clock className="h-8 w-8 text-primary" />
                      <h3 className="text-xl font-semibold">Express Delivery</h3>
                    </div>
                    <p className="text-muted-foreground mb-4">
                      Get your order delivered the next business day.
                    </p>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                        <span>Next business day</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                        <span>€9.99 additional fee</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                        <span>Order before 2 PM</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Shipping Areas */}
              <section>
                <h2 className="text-2xl font-bold mb-4">Shipping Areas</h2>
                <div className="bg-card border rounded-lg p-6">
                  <div className="flex gap-4 mb-4">
                    <MapPin className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-2">Currently Delivering To</h3>
                      <p className="text-muted-foreground">
                        We currently deliver throughout Germany. We're working on expanding 
                        to other European countries soon.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Order Processing */}
              <section>
                <h2 className="text-2xl font-bold mb-4">Order Processing</h2>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="bg-primary/10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Package className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Order Confirmation</h3>
                      <p className="text-muted-foreground text-sm">
                        You'll receive an email confirmation immediately after placing your order.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="bg-primary/10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Package className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Order Processing</h3>
                      <p className="text-muted-foreground text-sm">
                        We process orders within 24 hours. Orders placed before 2 PM are 
                        processed the same day.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="bg-primary/10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Truck className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Shipping</h3>
                      <p className="text-muted-foreground text-sm">
                        Once shipped, you'll receive a tracking number via email to track 
                        your package.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="bg-primary/10 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Delivery</h3>
                      <p className="text-muted-foreground text-sm">
                        Your order will be delivered to the address you provided. You'll 
                        receive notifications about delivery status.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Important Notes */}
              <section>
                <h2 className="text-2xl font-bold mb-4">Important Notes</h2>
                <div className="bg-muted rounded-lg p-6 space-y-3">
                  <p className="text-muted-foreground">
                    • Delivery times are estimates and may vary based on your location and 
                    carrier availability.
                  </p>
                  <p className="text-muted-foreground">
                    • We are not responsible for delays caused by shipping carriers, weather 
                    conditions, or customs.
                  </p>
                  <p className="text-muted-foreground">
                    • Please ensure someone is available to receive the delivery, or provide 
                    delivery instructions.
                  </p>
                  <p className="text-muted-foreground">
                    • Perishable items are packed with ice packs to maintain freshness during transit.
                  </p>
                </div>
              </section>

              {/* CTA */}
              <section className="bg-primary/10 rounded-lg p-6 text-center">
                <h2 className="text-2xl font-bold mb-4">Track Your Order</h2>
                <p className="text-muted-foreground mb-6">
                  Want to know where your order is? Track it using your order number.
                </p>
                <Link to="/track">
                  <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
                    Track Order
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

export default Shipping;
























