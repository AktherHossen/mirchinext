import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CreditCard, Plus, Trash2 } from 'lucide-react';

const Payments = () => {
  const cards = [
    { id: 1, type: 'Visa', last4: '4242', expiry: '12/25', isDefault: true },
    { id: 2, type: 'Mastercard', last4: '8888', expiry: '06/26', isDefault: false },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 overflow-x-hidden">
          <div className="container px-4 py-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <Link to="/" className="hover:text-foreground">Home</Link>
              <span>/</span>
              <Link to="/account" className="hover:text-foreground">Account</Link>
              <span>/</span>
              <span className="text-foreground">Payment Methods</span>
            </div>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold">Payment Methods</h1>
              <Button><Plus className="h-4 w-4 mr-2" />Add Card</Button>
            </div>
            <div className="space-y-4">
              {cards.map((card) => (
                <div key={card.id} className="bg-card border rounded-lg p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <CreditCard className="h-8 w-8 text-primary" />
                    <div>
                      <h3 className="font-semibold">{card.type} •••• {card.last4}</h3>
                      <p className="text-sm text-muted-foreground">Expires {card.expiry}</p>
                      {card.isDefault && <span className="text-xs text-primary">Default</span>}
                    </div>
                  </div>
                  <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4" /></Button>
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
};

export default Payments;




