import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { Link } from 'react-router-dom';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useState } from 'react';

const Notifications = () => {
  const [settings, setSettings] = useState({
    email: true,
    sms: false,
    push: true,
    orderUpdates: true,
    promotions: true,
    newsletter: true,
  });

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
              <span className="text-foreground">Notifications</span>
            </div>
            <h1 className="text-3xl font-bold mb-6">Notification Settings</h1>
            <div className="bg-card border rounded-lg p-6 max-w-2xl space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="email">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive updates via email</p>
                </div>
                <Switch id="email" checked={settings.email} onCheckedChange={(checked) => setSettings({...settings, email: checked})} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="sms">SMS Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive updates via SMS</p>
                </div>
                <Switch id="sms" checked={settings.sms} onCheckedChange={(checked) => setSettings({...settings, sms: checked})} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="push">Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive browser notifications</p>
                </div>
                <Switch id="push" checked={settings.push} onCheckedChange={(checked) => setSettings({...settings, push: checked})} />
              </div>
              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">Notification Types</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="orderUpdates">Order Updates</Label>
                    <Switch id="orderUpdates" checked={settings.orderUpdates} onCheckedChange={(checked) => setSettings({...settings, orderUpdates: checked})} />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="promotions">Promotions & Deals</Label>
                    <Switch id="promotions" checked={settings.promotions} onCheckedChange={(checked) => setSettings({...settings, promotions: checked})} />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="newsletter">Newsletter</Label>
                    <Switch id="newsletter" checked={settings.newsletter} onCheckedChange={(checked) => setSettings({...settings, newsletter: checked})} />
                  </div>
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

export default Notifications;




