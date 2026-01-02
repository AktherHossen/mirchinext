import React, { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Index from "./pages/Index";
import ProductDetail from "./pages/ProductDetail";
import Checkout from "./pages/Checkout";
import Category from "./pages/Category";
import Subcategory from "./pages/Subcategory";
import Search from "./pages/Search";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Auth from "./pages/Auth";
import AuthCallback from "./pages/AuthCallback";
import Wishlist from "./pages/Wishlist";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import Products from "./pages/admin/Products";
import ImportProducts from "./pages/admin/ImportProducts";
import ProductForm from "./pages/admin/ProductForm";
import Categories from "./pages/admin/Categories";
import Brands from "./pages/admin/Brands";
import AdminOrders from "./pages/admin/Orders";
import Customers from "./pages/admin/Customers";
import Analytics from "./pages/admin/Analytics";
import AdminShipping from "./pages/admin/Shipping";
import AdminSettings from "./pages/admin/Settings";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Help from "./pages/Help";
import Returns from "./pages/Returns";
import Shipping from "./pages/Shipping";
import Track from "./pages/Track";
import Offers from "./pages/Offers";
import BestSellers from "./pages/BestSellers";
import Account from "./pages/Account";
import Profile from "./pages/account/Profile";
import Orders from "./pages/account/Orders";
import Addresses from "./pages/account/Addresses";
import Payments from "./pages/account/Payments";
import Notifications from "./pages/account/Notifications";
import Security from "./pages/account/Security";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { useWishlistSync } from "./hooks/useWishlistSync";
import { useCartSync } from "./hooks/useCartSync";

// Component to handle sync hooks
const SyncWrapper = ({ children }: { children: React.ReactNode }) => {
  // Hooks must be called unconditionally - errors are handled inside the hooks
  useWishlistSync();
  useCartSync();
  return <>{children}</>;
};

const queryClient = new QueryClient();

// Component to hide Stripe button on route changes
const StripeButtonHider = () => {
  const location = useLocation();
  
  useEffect(() => {
    const hideStripeButton = () => {
      // Find and hide all Stripe branding elements
      const selectors = [
        'a[href*="stripe.com"]',
        'button[aria-label*="Stripe"]',
        '[data-testid*="stripe"]',
        '[class*="stripe-button"]',
        '[id*="stripe-button"]',
        '.stripe-powered-by',
        '#stripe-powered-by',
        '[aria-label*="Stripe"]',
        '[title*="Stripe"][title*="Powered"]'
      ];

      selectors.forEach(selector => {
        try {
          const elements = document.querySelectorAll(selector);
          elements.forEach(el => {
            if (el.textContent?.toLowerCase().includes('stripe') || 
                el.getAttribute('href')?.includes('stripe.com')) {
              (el as HTMLElement).style.display = 'none';
              (el as HTMLElement).style.visibility = 'hidden';
              (el as HTMLElement).style.opacity = '0';
              (el as HTMLElement).style.pointerEvents = 'none';
              (el as HTMLElement).style.position = 'fixed';
              (el as HTMLElement).style.left = '-9999px';
              (el as HTMLElement).style.zIndex = '-9999';
            }
          });
        } catch (e) {
          // Ignore errors
        }
      });

      // Also check for elements with "stripe >" text
      const allElements = document.querySelectorAll('a, button, div, span');
      allElements.forEach(el => {
        const text = el.textContent?.toLowerCase() || '';
        if (text.includes('stripe') && (text.includes('>') || text.includes('powered'))) {
          (el as HTMLElement).style.display = 'none';
          (el as HTMLElement).style.visibility = 'hidden';
          (el as HTMLElement).style.opacity = '0';
          (el as HTMLElement).style.pointerEvents = 'none';
        }
      });
    };

    // Run immediately
    hideStripeButton();

    // Run after a short delay to catch dynamically loaded elements
    const timer1 = setTimeout(hideStripeButton, 100);
    const timer2 = setTimeout(hideStripeButton, 500);
    const timer3 = setTimeout(hideStripeButton, 1000);

    // Use MutationObserver to catch elements added dynamically
    const observer = new MutationObserver(hideStripeButton);
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      observer.disconnect();
    };
  }, [location.pathname]); // Re-run on every route change
  
  return null;
};

const App = () => {
  console.log("App component rendering...");
  
  // Hide Stripe branding button on initial load
  useEffect(() => {
    const hideStripeButton = () => {
      // Find and hide all Stripe branding elements
      const selectors = [
        'a[href*="stripe.com"]',
        'button[aria-label*="Stripe"]',
        '[data-testid*="stripe"]',
        '[class*="stripe-button"]',
        '[id*="stripe-button"]',
        '.stripe-powered-by',
        '#stripe-powered-by',
        '[aria-label*="Stripe"]',
        '[title*="Stripe"][title*="Powered"]'
      ];

      selectors.forEach(selector => {
        try {
          const elements = document.querySelectorAll(selector);
          elements.forEach(el => {
            if (el.textContent?.toLowerCase().includes('stripe') || 
                el.getAttribute('href')?.includes('stripe.com')) {
              (el as HTMLElement).style.display = 'none';
              (el as HTMLElement).style.visibility = 'hidden';
              (el as HTMLElement).style.opacity = '0';
              (el as HTMLElement).style.pointerEvents = 'none';
              (el as HTMLElement).style.position = 'fixed';
              (el as HTMLElement).style.left = '-9999px';
              (el as HTMLElement).style.zIndex = '-9999';
            }
          });
        } catch (e) {
          // Ignore errors
        }
      });

      // Also check for elements with "stripe >" text
      const allElements = document.querySelectorAll('a, button, div, span');
      allElements.forEach(el => {
        const text = el.textContent?.toLowerCase() || '';
        if (text.includes('stripe') && (text.includes('>') || text.includes('powered'))) {
          (el as HTMLElement).style.display = 'none';
          (el as HTMLElement).style.visibility = 'hidden';
          (el as HTMLElement).style.opacity = '0';
          (el as HTMLElement).style.pointerEvents = 'none';
        }
      });
    };

    // Run immediately
    hideStripeButton();

    // Run after delays to catch dynamically loaded elements
    const timer1 = setTimeout(hideStripeButton, 100);
    const timer2 = setTimeout(hideStripeButton, 500);
    const timer3 = setTimeout(hideStripeButton, 1000);

    // Use MutationObserver to catch elements added dynamically
    const observer = new MutationObserver(hideStripeButton);
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      observer.disconnect();
    };
  }, []);
  
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ErrorBoundary>
            <StripeButtonHider />
            <SyncWrapper>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/product/:id" element={<ErrorBoundary><ProductDetail /></ErrorBoundary>} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/category/:categoryName" element={<Category />} />
                <Route path="/category/:categoryName/:subCategoryName" element={<Subcategory />} />
                <Route path="/search" element={<Search />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/auth/callback" element={<AuthCallback />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/login" element={<Login />} />
                
                {/* Static Pages */}
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/help" element={<Help />} />
                <Route path="/returns" element={<Returns />} />
                <Route path="/shipping" element={<Shipping />} />
                <Route path="/track" element={<Track />} />
                <Route path="/offers" element={<Offers />} />
                <Route path="/best-sellers" element={<BestSellers />} />
                
                {/* Account Routes */}
                <Route path="/account" element={<Account />} />
                <Route path="/account/profile" element={<Profile />} />
                <Route path="/account/orders" element={<Orders />} />
                <Route path="/account/addresses" element={<Addresses />} />
                <Route path="/account/payments" element={<Payments />} />
                <Route path="/account/notifications" element={<Notifications />} />
                <Route path="/account/security" element={<Security />} />
                
                {/* Admin Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/admin/products" element={<Products />} />
                <Route path="/admin/products/new" element={<ProductForm />} />
                <Route path="/admin/products/:id/edit" element={<ProductForm />} />
                <Route path="/admin/products/categories" element={<ErrorBoundary><Categories /></ErrorBoundary>} />
                <Route path="/admin/products/brands" element={<Brands />} />
                <Route path="/admin/import" element={<ImportProducts />} />
                <Route path="/admin/orders" element={<AdminOrders />} />
                <Route path="/admin/customers" element={<Customers />} />
                <Route path="/admin/analytics" element={<Analytics />} />
                <Route path="/admin/shipping" element={<AdminShipping />} />
                <Route path="/admin/settings" element={<AdminSettings />} />
                
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
              <ProductDetailModal />
            </SyncWrapper>
          </ErrorBoundary>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
