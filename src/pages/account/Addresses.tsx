import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Plus, Edit, Trash2, X, Check } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const Addresses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [address, setAddress] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    address: '',
    apartment: '',
    postalCode: '',
    city: '',
    phone: '',
    country: 'Germany',
  });

  useEffect(() => {
    const loadAddress = async () => {
      if (!user?.id) {
        setIsLoading(false);
        return;
      }

      try {
        const { data: profile, error } = await supabase
          .from('user_profiles')
          .select('address')
          .eq('id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error loading address:', error);
        }

        if (profile?.address) {
          setAddress(profile.address);
          setFormData({
            firstName: profile.address.firstName || '',
            lastName: profile.address.lastName || '',
            address: profile.address.address || '',
            apartment: profile.address.apartment || '',
            postalCode: profile.address.postalCode || '',
            city: profile.address.city || '',
            phone: profile.address.phone || profile.phone || '',
            country: profile.address.country || 'Germany',
          });
        }
      } catch (error) {
        console.error('Error loading address:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAddress();
  }, [user]);

  const formatAddress = (addr: any) => {
    if (!addr) return '';
    const parts = [
      addr.address,
      addr.apartment,
      `${addr.postalCode} ${addr.city}`,
      addr.country === 'Germany' ? 'DE' : addr.country === 'Switzerland' ? 'CH' : addr.country === 'Austria' ? 'AT' : addr.country,
    ].filter(Boolean);
    return parts.join(', ');
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form data to original address
    if (address) {
      setFormData({
        firstName: address.firstName || '',
        lastName: address.lastName || '',
        address: address.address || '',
        apartment: address.apartment || '',
        postalCode: address.postalCode || '',
        city: address.city || '',
        phone: address.phone || '',
        country: address.country || 'Germany',
      });
    }
  };

  const handleSave = async () => {
    if (!user?.id) {
      toast.error('You must be logged in to update your address');
      return;
    }

    if (!formData.firstName || !formData.lastName || !formData.address || !formData.postalCode || !formData.city) {
      toast.error('Please fill all required fields');
      return;
    }

    setIsSaving(true);
    try {
      const addressData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        address: formData.address,
        apartment: formData.apartment || null,
        postalCode: formData.postalCode,
        city: formData.city,
        phone: formData.phone,
        country: formData.country,
      };

      const { error } = await supabase
        .from('user_profiles')
        .update({
          address: addressData,
          phone: formData.phone,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) throw error;

      setAddress(addressData);
      setIsEditing(false);
      toast.success('Address updated successfully!');
    } catch (error: any) {
      console.error('Error updating address:', error);
      toast.error(error.message || 'Failed to update address');
    } finally {
      setIsSaving(false);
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
              <span className="text-foreground">Addresses</span>
            </div>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold">Saved Addresses</h1>
              {address && !isEditing && (
                <Button onClick={handleEdit}>
                  <Edit className="h-4 w-4 mr-2" />Edit Address
                </Button>
              )}
            </div>
            {isLoading ? (
              <div className="bg-card border rounded-lg p-6">
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Loading addresses...</p>
                </div>
              </div>
            ) : address ? (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-card border rounded-lg p-6">
                  {!isEditing ? (
                    <>
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold mb-1">
                            {address.firstName} {address.lastName}
                          </h3>
                          <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded">Default</span>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={handleEdit}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                        <div className="text-muted-foreground">
                          <p>{formatAddress(address)}</p>
                          {address.phone && <p className="mt-1">{address.phone}</p>}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold">Edit Address</h3>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={handleCancel}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      <div>
                        <Label htmlFor="country">Country/Region</Label>
                        <Select 
                          value={formData.country} 
                          onValueChange={(value) => setFormData({...formData, country: value})}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Germany">Germany</SelectItem>
                            <SelectItem value="Switzerland">Switzerland</SelectItem>
                            <SelectItem value="Austria">Austria</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="firstName">First name</Label>
                          <Input
                            id="firstName"
                            value={formData.firstName}
                            onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                            placeholder="First name"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="lastName">Last name</Label>
                          <Input
                            id="lastName"
                            value={formData.lastName}
                            onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                            placeholder="Last name"
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="address">Street & House Number</Label>
                        <Input
                          id="address"
                          value={formData.address}
                          onChange={(e) => setFormData({...formData, address: e.target.value})}
                          placeholder="Street & House Number"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="apartment" className="text-sm text-muted-foreground">Apartment, suite, etc. (optional)</Label>
                        <Input
                          id="apartment"
                          value={formData.apartment}
                          onChange={(e) => setFormData({...formData, apartment: e.target.value})}
                          placeholder="Apartment, suite, etc."
                          className="mt-1"
                        />
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="postalCode">Postal code</Label>
                          <Input
                            id="postalCode"
                            value={formData.postalCode}
                            onChange={(e) => setFormData({...formData, postalCode: e.target.value})}
                            placeholder="Postal code"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="city">City</Label>
                          <Input
                            id="city"
                            value={formData.city}
                            onChange={(e) => setFormData({...formData, city: e.target.value})}
                            placeholder="City"
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          placeholder="Phone number"
                          className="mt-1"
                        />
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={handleSave}
                          disabled={isSaving}
                          className="flex-1"
                        >
                          <Check className="h-4 w-4 mr-2" />
                          {isSaving ? 'Saving...' : 'Save Address'}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={handleCancel}
                          disabled={isSaving}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-card border rounded-lg p-6">
                <div className="text-center py-8">
                  <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No saved addresses</h3>
                  <p className="text-muted-foreground mb-4">
                    Add an address to make checkout faster
                  </p>
                  <Button onClick={() => navigate('/account/profile')}>
                    <Plus className="h-4 w-4 mr-2" />Add Address
                  </Button>
                </div>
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

export default Addresses;




