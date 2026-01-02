import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Package, Eye, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { formatEuro } from '@/lib/utils';
import { toast } from 'sonner';

interface Order {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  created_at: string;
  shipping_method?: string | null;
  tracking_number?: string | null;
  items_count?: number;
}

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      
      // Build query based on user authentication
      let query = supabase
        .from('orders')
        .select('id, order_number, status, total_amount, created_at, shipping_method, tracking_number')
        .order('created_at', { ascending: false });

      // If user is logged in, filter by user_id
      // If not logged in, RLS will handle showing only orders where user_id IS NULL
      if (user) {
        query = query.eq('user_id', user.id);
      } else {
        // For guest users, filter by user_id IS NULL
        query = query.is('user_id', null);
      }

      const { data: ordersData, error: ordersError } = await query;

      if (ordersError) throw ordersError;

      if (!ordersData || ordersData.length === 0) {
        setOrders([]);
        return;
      }

      // Get order IDs
      const orderIds = ordersData.map(order => order.id);

      // Fetch order items with quantities for these orders
      const { data: itemsData, error: itemsError } = await supabase
        .from('order_items')
        .select('order_id, quantity')
        .in('order_id', orderIds);

      if (itemsError) {
        console.error('Error fetching order items:', itemsError);
        // Continue without items count if this fails
      }

      // Sum quantities per order
      const itemsCountMap = new Map<string, number>();
      if (itemsData) {
        itemsData.forEach(item => {
          const currentCount = itemsCountMap.get(item.order_id) || 0;
          itemsCountMap.set(item.order_id, currentCount + (item.quantity || 0));
        });
      }

      // Transform data to include items count
      const ordersWithCounts: Order[] = ordersData.map((order: any) => ({
        id: order.id,
        order_number: order.order_number,
        status: order.status,
        total_amount: order.total_amount,
        created_at: order.created_at,
        shipping_method: order.shipping_method,
        tracking_number: order.tracking_number,
        items_count: itemsCountMap.get(order.id) || 0,
      }));

      setOrders(ordersWithCounts);
    } catch (error: any) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
      setOrders([]);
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
          <div className="container px-4 py-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <Link to="/" className="hover:text-foreground">Home</Link>
              <span>/</span>
              <Link to="/account" className="hover:text-foreground">Account</Link>
              <span>/</span>
              <span className="text-foreground">Orders</span>
            </div>
            <h1 className="text-3xl font-bold mb-6">My Orders</h1>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-2 text-muted-foreground">Loading orders...</span>
              </div>
            ) : orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="bg-card border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold font-mono">{order.order_number}</h3>
                        <p className="text-sm text-muted-foreground">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatEuro(order.total_amount)}</p>
                        <p className={`text-sm capitalize ${
                          order.status === 'delivered' || order.status === 'completed' 
                            ? 'text-green-600' 
                            : 'text-primary'
                        }`}>
                          {order.status}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Package className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {order.items_count || 0} {order.items_count === 1 ? 'item' : 'items'}
                      </span>
                      <Link to={`/track?order=${order.order_number}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          Track Order
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-card border rounded-lg p-12 text-center">
                <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No orders yet</h3>
                <p className="text-muted-foreground mb-6">Start shopping to see your orders here</p>
                <Link to="/">
                  <Button>Start Shopping</Button>
                </Link>
              </div>
            )}
          </div>
        </main>
      </div>
      <CartSidebar />
      <FloatingCartSummary />
    </div>
  );
};

export default Orders;




