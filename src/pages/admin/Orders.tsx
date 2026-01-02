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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/lib/supabase';
import { formatEuro } from '@/lib/utils';
import { ShoppingCart, Package, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { shippingCarriers } from '@/lib/shippingCarriers';

interface Order {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  created_at: string;
  user_id?: string;
  shipping_method?: string | null;
  tracking_number?: string | null;
}

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingShippingMethod, setEditingShippingMethod] = useState<string | undefined>(undefined);
  const [editingTrackingNumber, setEditingTrackingNumber] = useState<string>('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleEditShipping = (order: Order) => {
    setSelectedOrder(order);
    setEditingShippingMethod(order.shipping_method || undefined);
    setEditingTrackingNumber(order.tracking_number || '');
    setEditDialogOpen(true);
  };

  const handleSaveShipping = async () => {
    if (!selectedOrder) return;

    try {
      setSaving(true);
      
      const updateData: any = {
        updated_at: new Date().toISOString(),
      };
      
      // Only include fields that are being updated
      if (editingShippingMethod !== undefined) {
        updateData.shipping_method = editingShippingMethod || null;
      }
      if (editingTrackingNumber !== undefined) {
        updateData.tracking_number = editingTrackingNumber.trim() || null;
      }

      const { data, error } = await supabase
        .from('orders')
        .update(updateData)
        .eq('id', selectedOrder.id)
        .select();

      if (error) {
        console.error('Update error details:', error);
        throw error;
      }

      console.log('Update successful:', data);
      toast.success('Shipping information updated successfully');
      setEditDialogOpen(false);
      await fetchOrders(); // Refresh orders list
    } catch (error: any) {
      console.error('Error updating shipping info:', error);
      const errorMessage = error.message || 'Failed to update shipping information';
      toast.error(errorMessage);
    } finally {
      setSaving(false);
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
          <h1 className="text-3xl font-bold">Orders</h1>
          <p className="text-muted-foreground">View and manage customer orders</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Orders ({orders.length})</CardTitle>
            <CardDescription>Manage customer orders and fulfillment</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">Loading orders...</div>
            ) : orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <ShoppingCart className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
                <p className="text-muted-foreground">
                  Orders will appear here when customers make purchases.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order Number</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Shipping Method</TableHead>
                      <TableHead>Tracking Number</TableHead>
                      <TableHead>Total Amount</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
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
                        <TableCell>
                          {order.shipping_method ? (
                            <div className="flex items-center gap-2">
                              <Truck className="h-4 w-4 text-muted-foreground" />
                              <span>{order.shipping_method}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">Not set</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {order.tracking_number ? (
                            <span className="font-mono text-sm">{order.tracking_number}</span>
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell className="font-semibold">
                          {formatEuro(order.total_amount)}
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleEditShipping(order)}
                          >
                            <Package className="h-4 w-4 mr-2" />
                            Edit Shipping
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

      {/* Edit Shipping Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Shipping Information</DialogTitle>
            <DialogDescription>
              Update shipping method and tracking number for order {selectedOrder?.order_number}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="shipping-method">Shipping Method</Label>
              <Select
                value={editingShippingMethod || undefined}
                onValueChange={(value) => setEditingShippingMethod(value)}
              >
                <SelectTrigger id="shipping-method">
                  <SelectValue placeholder="Select shipping method" />
                </SelectTrigger>
                <SelectContent>
                  {shippingCarriers.map((carrier) => (
                    <SelectItem key={carrier.code} value={carrier.code}>
                      {carrier.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {editingShippingMethod && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
                  onClick={() => setEditingShippingMethod(undefined)}
                >
                  Clear selection
                </Button>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="tracking-number">Tracking Number</Label>
              <Input
                id="tracking-number"
                value={editingTrackingNumber}
                onChange={(e) => setEditingTrackingNumber(e.target.value)}
                placeholder="Enter tracking number"
              />
              <p className="text-sm text-muted-foreground">
                Enter the tracking number provided by the shipping carrier
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveShipping} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default Orders;


