import { AdminLayout } from '@/components/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Truck, Package } from 'lucide-react';
import { shippingCarriers } from '@/lib/shippingCarriers';

const Shipping = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Shipping</h1>
          <p className="text-muted-foreground">Manage shipping methods and rates</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Shipping Methods</CardTitle>
            <CardDescription>
              Available shipping carriers for your store. Select a carrier and enter tracking numbers when managing orders.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {shippingCarriers.map((carrier) => (
                <Card key={carrier.code} className="border">
                  <CardContent className="pt-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="rounded-full bg-primary/10 p-4">
                        <Truck className="h-8 w-8 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{carrier.name}</h3>
                        <Badge variant="secondary" className="mt-2">
                          {carrier.code}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <p className="break-all">
                          Tracking: {carrier.trackingUrl.split('?')[0]}...
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="mt-6 p-4 bg-muted rounded-lg">
              <div className="flex items-start gap-3">
                <Package className="h-5 w-5 text-primary mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold mb-1">How to Use</h4>
                  <p className="text-sm text-muted-foreground">
                    Go to the <strong>Orders</strong> page to assign shipping methods and tracking numbers to individual orders. 
                    When a customer tracks their order, they will be redirected to the carrier's tracking page automatically.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default Shipping;


