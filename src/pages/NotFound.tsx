import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { CartSidebar } from "@/components/CartSidebar";
import { FloatingCartSummary } from "@/components/FloatingCartSummary";
import { Button } from "@/components/ui/button";
import { Home, Search, ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 overflow-x-hidden">
          <div className="container px-4 py-8">
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
              <div className="mb-8">
                <h1 className="text-9xl font-bold text-primary mb-4">404</h1>
                <h2 className="text-3xl font-bold mb-4">Page Not Found</h2>
                <p className="text-xl text-muted-foreground mb-8 max-w-md">
                  Oops! The page you're looking for doesn't exist. It might have been moved, deleted, or the URL might be incorrect.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Link to="/">
                  <Button size="lg" className="w-full sm:w-auto">
                    <Home className="h-4 w-4 mr-2" />
                    Go to Homepage
                  </Button>
                </Link>
                <Button 
                  variant="outline" 
                  size="lg" 
                  onClick={() => window.history.back()}
                  className="w-full sm:w-auto"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Go Back
                </Button>
              </div>

              <div className="bg-muted rounded-lg p-6 max-w-md w-full">
                <h3 className="font-semibold mb-4">Popular Pages</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <Link to="/" className="text-primary hover:underline">Home</Link>
                  <Link to="/offers" className="text-primary hover:underline">Offers</Link>
                  <Link to="/best-sellers" className="text-primary hover:underline">Best Sellers</Link>
                  <Link to="/help" className="text-primary hover:underline">Help Center</Link>
                  <Link to="/contact" className="text-primary hover:underline">Contact</Link>
                  <Link to="/account" className="text-primary hover:underline">My Account</Link>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <CartSidebar />
      <FloatingCartSummary />
    </div>
  );
};

export default NotFound;
