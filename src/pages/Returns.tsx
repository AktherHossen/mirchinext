import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Package, Clock, CheckCircle, AlertCircle } from 'lucide-react';

const Returns = () => {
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
              <span className="text-foreground">Returns</span>
            </div>

            {/* Page Header */}
            <div className="mb-12">
              <h1 className="text-4xl font-bold mb-4">Returns & Refunds</h1>
              <p className="text-xl text-muted-foreground">
                Easy returns within 14 days of delivery
              </p>
            </div>

            {/* Return Process */}
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-bold mb-6">How to Return an Item</h2>
                <div className="grid md:grid-cols-4 gap-4 mb-8">
                  <div className="text-center">
                    <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-primary font-bold">1</span>
                    </div>
                    <h3 className="font-semibold mb-2">Request Return</h3>
                    <p className="text-sm text-muted-foreground">
                      Log in to your account and go to Orders to request a return
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-primary font-bold">2</span>
                    </div>
                    <h3 className="font-semibold mb-2">Package Item</h3>
                    <p className="text-sm text-muted-foreground">
                      Pack the item in its original packaging with all accessories
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-primary font-bold">3</span>
                    </div>
                    <h3 className="font-semibold mb-2">Ship Back</h3>
                    <p className="text-sm text-muted-foreground">
                      Use the prepaid return label we provide or ship to our address
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-primary font-bold">4</span>
                    </div>
                    <h3 className="font-semibold mb-2">Get Refund</h3>
                    <p className="text-sm text-muted-foreground">
                      Receive your refund within 5-7 business days after we receive the item
                    </p>
                  </div>
                </div>
              </section>

              {/* Return Policy */}
              <section>
                <h2 className="text-2xl font-bold mb-4">Return Policy</h2>
                <div className="bg-card border rounded-lg p-6 space-y-4">
                  <div className="flex gap-4">
                    <Clock className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-2">Return Window</h3>
                      <p className="text-muted-foreground">
                        You have 14 days from the date of delivery to return most items. 
                        Perishable items must be returned within 48 hours if there's a quality issue.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <CheckCircle className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-2">Condition Requirements</h3>
                      <p className="text-muted-foreground">
                        Items must be unused, unopened, and in their original packaging with all 
                        tags and accessories included.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <Package className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold mb-2">Return Shipping</h3>
                      <p className="text-muted-foreground">
                        Free returns are available for defective or incorrect items. For other returns, 
                        return shipping costs may apply unless you choose to drop off at our location.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Non-Returnable Items */}
              <section>
                <h2 className="text-2xl font-bold mb-4">Non-Returnable Items</h2>
                <div className="bg-muted rounded-lg p-6">
                  <div className="flex gap-4 mb-4">
                    <AlertCircle className="h-6 w-6 text-destructive flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-muted-foreground mb-4">
                        The following items cannot be returned:
                      </p>
                      <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                        <li>Perishable items that have been opened or consumed</li>
                        <li>Items damaged by misuse or normal wear</li>
                        <li>Items without original packaging or tags</li>
                        <li>Personalized or custom-made products</li>
                        <li>Items returned after the 14-day return window</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </section>

              {/* Refund Process */}
              <section>
                <h2 className="text-2xl font-bold mb-4">Refund Process</h2>
                <div className="bg-card border rounded-lg p-6">
                  <p className="text-muted-foreground mb-4">
                    Once we receive and inspect your returned item, we will process your refund. 
                    Refunds are issued to the original payment method within 5-7 business days.
                  </p>
                  <p className="text-muted-foreground">
                    You will receive an email confirmation when your refund has been processed. 
                    Please note that it may take additional time for your bank or credit card 
                    company to post the refund to your account.
                  </p>
                </div>
              </section>

              {/* CTA */}
              <section className="bg-primary/10 rounded-lg p-6 text-center">
                <h2 className="text-2xl font-bold mb-4">Need Help with a Return?</h2>
                <p className="text-muted-foreground mb-6">
                  Our customer service team is here to assist you with any questions
                </p>
                <div className="flex gap-4 justify-center">
                  <Link to="/account/orders">
                    <Button>View My Orders</Button>
                  </Link>
                  <Link to="/contact">
                    <Button variant="outline">Contact Support</Button>
                  </Link>
                </div>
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

export default Returns;
























