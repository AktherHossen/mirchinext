import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Package, Truck, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { getTrackingUrl, getCarrierByCode } from '@/lib/shippingCarriers';
import { toast } from 'sonner';

interface OrderTrackingInfo {
  order_number: string;
  status: string;
  shipping_method: string | null;
  tracking_number: string | null;
  created_at: string;
}

const Track = () => {
  const [orderNumber, setOrderNumber] = useState('');
  const [trackingInfo, setTrackingInfo] = useState<OrderTrackingInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim()) return;

    try {
      setLoading(true);
      setSearched(true);
      
      const { data, error } = await supabase
        .from('orders')
        .select('order_number, status, shipping_method, tracking_number, created_at')
        .eq('order_number', orderNumber.trim())
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        setTrackingInfo(null);
        toast.error('Order not found. Please check your order number.');
        return;
      }

      // If tracking number exists, redirect directly to carrier tracking page
      if (data.tracking_number && data.shipping_method) {
        const trackingUrl = getTrackingUrl(data.shipping_method, data.tracking_number);
        if (trackingUrl) {
          // Redirect directly to carrier tracking page
          window.location.href = trackingUrl;
          return; // Don't continue execution - redirect will happen
        }
      }

      // If no tracking number, show the order info with "Tracking not available" message
      setTrackingInfo(data);
    } catch (error: any) {
      console.error('Error fetching order:', error);
      toast.error('Failed to fetch order information');
      setTrackingInfo(null);
    } finally {
      setLoading(false);
    }
  };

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
              <span className="text-foreground">Track Order</span>
            </div>

            {/* Page Header */}
            <div className="mb-12 text-center">
              <h1 className="text-4xl font-bold mb-4">Track Your Order</h1>
              <p className="text-xl text-muted-foreground">
                Enter your order number to track your shipment
              </p>
            </div>

            {/* Tracking Form */}
            <div className="bg-card border rounded-lg p-6 mb-8">
              <form onSubmit={handleTrack} className="space-y-4">
                <div>
                  <Label htmlFor="orderNumber">Order Number</Label>
                  <Input
                    id="orderNumber"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="Enter your order number"
                    className="mt-1"
                    required
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    You can find your order number in the confirmation email we sent you.
                  </p>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Searching...' : 'Track Order'}
                </Button>
              </form>
            </div>

            {/* Tracking Results */}
            {trackingInfo && (
              <div className="space-y-6">
                <div className="bg-card border rounded-lg p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-2">Order #{trackingInfo.order_number}</h2>
                      <p className="text-muted-foreground">
                        Status: <span className="font-semibold text-primary capitalize">{trackingInfo.status}</span>
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Ordered on {new Date(trackingInfo.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Package className="h-12 w-12 text-primary" />
                  </div>

                  {/* Shipping Information */}
                  <div className="space-y-4">
                    {trackingInfo.shipping_method && (
                      <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                        <Truck className="h-5 w-5 text-primary" />
                        <div className="flex-1">
                          <p className="text-sm text-muted-foreground">Shipping Carrier</p>
                          <p className="font-semibold">{trackingInfo.shipping_method}</p>
                        </div>
                      </div>
                    )}

                    {trackingInfo.tracking_number ? (
                      <div className="space-y-3">
                        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                          <p className="text-sm text-muted-foreground mb-2">Tracking Number</p>
                          <p className="font-mono font-semibold text-lg">{trackingInfo.tracking_number}</p>
                        </div>
                        {trackingInfo.shipping_method && getTrackingUrl(trackingInfo.shipping_method, trackingInfo.tracking_number) && (
                          <Button 
                            className="w-full" 
                            onClick={() => {
                              const url = getTrackingUrl(trackingInfo.shipping_method!, trackingInfo.tracking_number!);
                              if (url) window.location.href = url;
                            }}
                          >
                            <Truck className="h-4 w-4 mr-2" />
                            Track on {getCarrierByCode(trackingInfo.shipping_method)?.name || trackingInfo.shipping_method} Website
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div className="p-6 bg-muted rounded-lg text-center">
                        <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                        <h3 className="font-semibold mb-2">Tracking Not Available</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          The tracking number for this order has not been entered yet. 
                          Please check back later or contact our support team for assistance.
                        </p>
                        <Link to="/contact">
                          <Button variant="outline">Contact Support</Button>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>

                {/* Help Section */}
                <div className="bg-muted rounded-lg p-6 text-center">
                  <h3 className="font-semibold mb-2">Need Help?</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    If you have questions about your order or delivery, contact our support team.
                  </p>
                  <Link to="/contact">
                    <Button variant="outline">Contact Support</Button>
                  </Link>
                </div>
              </div>
            )}

            {/* No Results Message */}
            {!trackingInfo && searched && !loading && (
              <div className="bg-muted rounded-lg p-6 text-center">
                <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Order Not Found</h3>
                <p className="text-muted-foreground mb-4">
                  No order found with this order number. Please verify the number 
                  and try again, or contact our support team for assistance.
                </p>
                <Link to="/contact">
                  <Button variant="outline">Contact Support</Button>
                </Link>
              </div>
            )}

            {/* Helpful Links */}
            <div className="mt-8 grid md:grid-cols-2 gap-4">
              <Link to="/account/orders" className="bg-card border rounded-lg p-4 hover:shadow-lg transition-all">
                <h3 className="font-semibold mb-2">View All Orders</h3>
                <p className="text-sm text-muted-foreground">See all your past and current orders</p>
              </Link>
              <Link to="/shipping" className="bg-card border rounded-lg p-4 hover:shadow-lg transition-all">
                <h3 className="font-semibold mb-2">Shipping Information</h3>
                <p className="text-sm text-muted-foreground">Learn about our delivery options</p>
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

export default Track;























