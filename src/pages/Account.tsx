import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { User, ShoppingBag, MapPin, CreditCard, Bell, Shield } from 'lucide-react';

const Account = () => {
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
              <span className="text-foreground">/ My Account</span>
            </div>

            {/* Page Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-2">
                <User className="h-8 w-8" />
                <div>
                  <h1 className="text-3xl font-bold">My Account</h1>
                  <p className="text-muted-foreground">
                    Manage your account settings and preferences
                  </p>
                </div>
              </div>
            </div>

            {/* Account Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Profile */}
              <Link to="/account/profile">
                <div className="bg-card border rounded-lg p-6 hover:shadow-lg transition-all cursor-pointer">
                  <User className="h-8 w-8 mb-4 text-primary" />
                  <h3 className="text-lg font-semibold mb-2">Profile Information</h3>
                  <p className="text-sm text-muted-foreground">
                    Update your personal information and preferences
                  </p>
                </div>
              </Link>

              {/* Orders */}
              <Link to="/account/orders">
                <div className="bg-card border rounded-lg p-6 hover:shadow-lg transition-all cursor-pointer">
                  <ShoppingBag className="h-8 w-8 mb-4 text-primary" />
                  <h3 className="text-lg font-semibold mb-2">My Orders</h3>
                  <p className="text-sm text-muted-foreground">
                    View and track your order history
                  </p>
                </div>
              </Link>

              {/* Addresses */}
              <Link to="/account/addresses">
                <div className="bg-card border rounded-lg p-6 hover:shadow-lg transition-all cursor-pointer">
                  <MapPin className="h-8 w-8 mb-4 text-primary" />
                  <h3 className="text-lg font-semibold mb-2">Addresses</h3>
                  <p className="text-sm text-muted-foreground">
                    Manage your delivery addresses
                  </p>
                </div>
              </Link>

              {/* Payment Methods */}
              <Link to="/account/payments">
                <div className="bg-card border rounded-lg p-6 hover:shadow-lg transition-all cursor-pointer">
                  <CreditCard className="h-8 w-8 mb-4 text-primary" />
                  <h3 className="text-lg font-semibold mb-2">Payment Methods</h3>
                  <p className="text-sm text-muted-foreground">
                    Manage your payment options
                  </p>
                </div>
              </Link>

              {/* Notifications */}
              <Link to="/account/notifications">
                <div className="bg-card border rounded-lg p-6 hover:shadow-lg transition-all cursor-pointer">
                  <Bell className="h-8 w-8 mb-4 text-primary" />
                  <h3 className="text-lg font-semibold mb-2">Notifications</h3>
                  <p className="text-sm text-muted-foreground">
                    Manage your notification preferences
                  </p>
                </div>
              </Link>

              {/* Security */}
              <Link to="/account/security">
                <div className="bg-card border rounded-lg p-6 hover:shadow-lg transition-all cursor-pointer">
                  <Shield className="h-8 w-8 mb-4 text-primary" />
                  <h3 className="text-lg font-semibold mb-2">Security</h3>
                  <p className="text-sm text-muted-foreground">
                    Change password and security settings
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </main>
      </div>

      <CartSidebar />
      <FloatingCartSummary />
    </div>
  );
};

export default Account;























