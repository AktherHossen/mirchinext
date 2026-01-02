import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { supabase } from '@/lib/supabase';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { Users, Mail, Phone, Calendar, ShoppingCart, Euro } from 'lucide-react';
import { formatEuro } from '@/lib/utils';

interface Customer {
  id: string;
  email?: string;
  full_name?: string;
  phone?: string;
  created_at: string;
  total_orders?: number;
  total_spent?: number;
}

interface CustomerOrder {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  created_at: string;
  shipping_address?: any;
}

const Customers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch customers from orders (this bypasses RLS issues and gives us actual customers)
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('user_id, total_amount, created_at')
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      // Group orders by user_id to get customer stats
      const customerMap = new Map<string, { orders: number; total: number; firstOrder: string }>();
      
      orders?.forEach((order) => {
        if (!order.user_id) return; // Skip guest orders
        
        const existing = customerMap.get(order.user_id) || {
          orders: 0,
          total: 0,
          firstOrder: order.created_at,
        };
        
        customerMap.set(order.user_id, {
          orders: existing.orders + 1,
          total: existing.total + Number(order.total_amount || 0),
          firstOrder: order.created_at < existing.firstOrder ? order.created_at : existing.firstOrder,
        });
      });

      // Get unique user IDs
      const userIds = Array.from(customerMap.keys());

      // Try to get user profiles for these users
      const customerData: Customer[] = [];
      
      for (const userId of userIds) {
        const stats = customerMap.get(userId)!;
        
        // Try to get profile info
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('email, full_name, phone, created_at')
          .eq('id', userId)
          .single();

        // If profile doesn't exist, try to get email from orders
        let email = profile?.email;
        if (!email && orders) {
          const userOrder = orders.find(o => o.user_id === userId);
          if (userOrder) {
            // Try to extract email from shipping_address if available
            const { data: orderWithAddress } = await supabase
              .from('orders')
              .select('shipping_address')
              .eq('user_id', userId)
              .limit(1)
              .single();
            
            if (orderWithAddress?.shipping_address && typeof orderWithAddress.shipping_address === 'object') {
              email = (orderWithAddress.shipping_address as any).email;
            }
          }
        }

        customerData.push({
          id: userId,
          email: email || 'N/A',
          full_name: profile?.full_name,
          phone: profile?.phone,
          created_at: profile?.created_at || stats.firstOrder,
          total_orders: stats.orders,
          total_spent: stats.total,
        });
      }

      // Sort by total spent (descending)
      customerData.sort((a, b) => (b.total_spent || 0) - (a.total_spent || 0));
      
      setCustomers(customerData);
    } catch (error: any) {
      console.error('Error fetching customers:', error);
      setError(error.message || 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (customer: Customer) => {
    setSelectedCustomer(customer);
    setDetailDialogOpen(true);
    setLoadingOrders(true);
    
    try {
      // Fetch all orders for this customer
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('id, order_number, status, total_amount, created_at, shipping_address')
        .eq('user_id', customer.id)
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;
      setCustomerOrders(orders || []);
    } catch (error: any) {
      console.error('Error fetching customer orders:', error);
      setCustomerOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      completed: 'default',
      delivered: 'default',
      pending: 'secondary',
      processing: 'secondary',
      cancelled: 'destructive',
    };
    return variants[status] || 'outline';
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Customers</h1>
          <p className="text-muted-foreground">View and manage your customers</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Customers ({customers.length})</CardTitle>
            <CardDescription>Manage customer accounts and information</CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-4 bg-destructive/10 text-destructive rounded-md">
                <p className="text-sm">{error}</p>
                <p className="text-xs mt-2 text-muted-foreground">
                  Note: Customer data is fetched from orders. Users who haven't placed orders may not appear here.
                </p>
              </div>
            )}
            {loading ? (
              <div className="text-center py-8">Loading customers...</div>
            ) : customers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Users className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No customers yet</h3>
                <p className="text-muted-foreground">
                  Customer accounts will appear here when users place orders.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Orders</TableHead>
                      <TableHead>Total Spent</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customers.map((customer) => (
                      <TableRow key={customer.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {customer.full_name || 'Customer'}
                            </div>
                            <div className="text-xs text-muted-foreground font-mono">
                              {customer.id.substring(0, 8)}...
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{customer.email || 'N/A'}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {customer.total_orders || 0} orders
                          </Badge>
                        </TableCell>
                        <TableCell className="font-semibold">
                          {formatEuro(customer.total_spent || 0)}
                        </TableCell>
                        <TableCell>
                          {new Date(customer.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleViewDetails(customer)}
                          >
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Customer Details Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Customer Details</DialogTitle>
            <DialogDescription>
              View detailed information and order history for this customer
            </DialogDescription>
          </DialogHeader>
          
          {selectedCustomer && (
            <div className="space-y-6 py-4">
              {/* Customer Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Customer Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Name</p>
                        <p className="text-base font-semibold">
                          {selectedCustomer.full_name || 'Customer'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Email</p>
                        <p className="text-base">{selectedCustomer.email || 'N/A'}</p>
                      </div>
                    </div>
                    {selectedCustomer.phone && (
                      <div className="flex items-start gap-3">
                        <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Phone</p>
                          <p className="text-base">{selectedCustomer.phone}</p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Joined</p>
                        <p className="text-base">
                          {new Date(selectedCustomer.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 border-t">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-3">
                        <ShoppingCart className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                          <p className="text-2xl font-bold">{selectedCustomer.total_orders || 0}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Euro className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Total Spent</p>
                          <p className="text-2xl font-bold">
                            {formatEuro(selectedCustomer.total_spent || 0)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Order History */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Order History</CardTitle>
                  <CardDescription>
                    {customerOrders.length} {customerOrders.length === 1 ? 'order' : 'orders'} total
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingOrders ? (
                    <div className="text-center py-8">Loading orders...</div>
                  ) : customerOrders.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No orders found for this customer
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Order Number</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {customerOrders.map((order) => (
                            <TableRow key={order.id}>
                              <TableCell className="font-mono text-sm">
                                {order.order_number}
                              </TableCell>
                              <TableCell>
                                {new Date(order.created_at).toLocaleDateString()}
                              </TableCell>
                              <TableCell>
                                <Badge variant={getStatusBadge(order.status)}>
                                  {order.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="font-semibold">
                                {formatEuro(order.total_amount)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Customers;

