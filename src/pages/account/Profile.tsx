import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Edit } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

const Profile = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.user_metadata?.full_name || '',
    email: user?.email || '',
    phone: '',
  });

  // Load user profile and address
  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.id) {
        setIsLoading(false);
        return;
      }

      try {
        const { data: profile, error } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error loading profile:', error);
          toast.error('Failed to load profile');
        }

        if (profile) {
          setFormData(prev => ({
            ...prev,
            fullName: profile.full_name || prev.fullName,
            email: profile.email || user.email || prev.email,
            phone: profile.phone || prev.phone,
          }));
        }
      } catch (error) {
        console.error('Error loading profile:', error);
        toast.error('Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.id) {
      toast.error('You must be logged in to update your profile');
      return;
    }

    setIsSaving(true);
    try {
      // Get existing address to preserve it
      const { data: existingProfile } = await supabase
        .from('user_profiles')
        .select('address')
        .eq('id', user.id)
        .single();

      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          id: user.id,
          email: user.email,
          full_name: formData.fullName,
          phone: formData.phone,
          address: existingProfile?.address || null, // Preserve existing address
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'id',
        });

      if (error) throw error;

      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    // Reload original data
    if (user?.id) {
      supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single()
        .then(({ data: profile }) => {
          if (profile) {
            setFormData({
              fullName: profile.full_name || user?.user_metadata?.full_name || '',
              email: user?.email || '',
              phone: profile.phone || '',
            });
          }
        });
    }
    setIsEditing(false);
  };

  // Split full name into first and last name
  const getFirstName = () => {
    if (formData.fullName) {
      const parts = formData.fullName.trim().split(' ');
      return parts[0] || '';
    }
    return '';
  };

  const getLastName = () => {
    if (formData.fullName) {
      const parts = formData.fullName.trim().split(' ');
      return parts.slice(1).join(' ') || '';
    }
    return '';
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
              <span className="text-foreground">Profile</span>
            </div>
            <h1 className="text-3xl font-bold mb-6">Profile Information</h1>
            {isLoading ? (
              <div className="bg-card border rounded-lg p-6 max-w-2xl">
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Loading profile...</p>
                </div>
              </div>
            ) : (
              <div className="bg-card border rounded-lg p-6 max-w-2xl">
                {!isEditing ? (
                  <>
                    <div className="flex items-center justify-end mb-4">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setIsEditing(true)}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <Label className="text-sm text-muted-foreground">First name</Label>
                          <p className="text-base font-medium mt-1">
                            {getFirstName() || 'Undisclosed'}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm text-muted-foreground">Email</Label>
                          <p className="text-base font-medium mt-1">
                            {formData.email || 'Undisclosed'}
                          </p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <Label className="text-sm text-muted-foreground">Last name</Label>
                          <p className="text-base font-medium mt-1">
                            {getLastName() || 'Undisclosed'}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm text-muted-foreground">Phone</Label>
                          <p className="text-base font-medium mt-1">
                            {formData.phone || 'Undisclosed'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex items-center justify-end mb-4">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        type="button"
                        onClick={handleCancel}
                        disabled={isSaving}
                      >
                        Cancel
                      </Button>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input 
                          id="fullName" 
                          value={formData.fullName} 
                          onChange={(e) => setFormData({...formData, fullName: e.target.value})} 
                          className="mt-1" 
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" value={formData.email} disabled className="mt-1" />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        <Input 
                          id="phone" 
                          value={formData.phone} 
                          onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                          className="mt-1" 
                        />
                      </div>
                    </div>

                    <Button type="submit" disabled={isSaving}>
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </form>
                )}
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

export default Profile;




