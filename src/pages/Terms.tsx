import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { Link } from 'react-router-dom';

const Terms = () => {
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
              <span className="text-foreground">Terms & Conditions</span>
            </div>

            {/* Page Header */}
            <div className="mb-12">
              <h1 className="text-4xl font-bold mb-4">Terms & Conditions</h1>
              <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
            </div>

            {/* Content */}
            <div className="space-y-8 prose max-w-none">
              <section>
                <h2 className="text-2xl font-bold mb-4">1. Acceptance of Terms</h2>
                <p className="text-muted-foreground leading-relaxed">
                  By accessing and using MIRCHICART, you accept and agree to be bound by the terms 
                  and provision of this agreement. If you do not agree to these terms, please do not 
                  use our service.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">2. Use License</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Permission is granted to temporarily access the materials on MIRCHICART's website 
                  for personal, non-commercial transitory viewing only. This is the grant of a license, 
                  not a transfer of title, and under this license you may not:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                  <li>Modify or copy the materials</li>
                  <li>Use the materials for any commercial purpose or for any public display</li>
                  <li>Attempt to reverse engineer any software contained on the website</li>
                  <li>Remove any copyright or other proprietary notations from the materials</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">3. Orders and Payment</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  When you place an order through our website, you are making an offer to purchase 
                  products. We reserve the right to accept or reject your order for any reason. 
                  Prices are subject to change without notice.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Payment must be received before we process and ship your order. We accept various 
                  payment methods including credit cards, debit cards, and digital wallets.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">4. Shipping and Delivery</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We offer shipping within Germany. Delivery times are estimates and not guaranteed. 
                  Free shipping is available on orders above €39. We are not responsible for delays 
                  caused by shipping carriers or customs.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">5. Returns and Refunds</h2>
                <p className="text-muted-foreground leading-relaxed">
                  You may return products within 14 days of delivery for a full refund, provided the 
                  items are unused and in their original packaging. Perishable items may have different 
                  return policies. Please refer to our Returns page for detailed information.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">6. Product Information</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We strive to provide accurate product descriptions and images. However, we do not 
                  warrant that product descriptions or other content on this site is accurate, complete, 
                  reliable, current, or error-free.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">7. Limitation of Liability</h2>
                <p className="text-muted-foreground leading-relaxed">
                  MIRCHICART shall not be liable for any indirect, incidental, special, consequential, 
                  or punitive damages resulting from your use of or inability to use the service.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">8. Privacy</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Your use of our website is also governed by our Privacy Policy. Please review our 
                  Privacy Policy to understand our practices.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">9. Changes to Terms</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We reserve the right to modify these terms at any time. Your continued use of the 
                  website after any such changes constitutes your acceptance of the new terms.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4">10. Contact Information</h2>
                <p className="text-muted-foreground leading-relaxed">
                  If you have any questions about these Terms & Conditions, please contact us at 
                  support@mirchicart.de or +49 30 12345678.
                </p>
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

export default Terms;
























