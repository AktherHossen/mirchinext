import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { signIn } from '@/lib/supabase';
import { checkIsAdmin } from '@/lib/supabase';
import { toast } from 'sonner';
import { Loader2, Mail, Lock, Shield } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  });

  // Redirect if already logged in and is admin
  useEffect(() => {
    const checkAdmin = async () => {
      if (user) {
        const isAdmin = await checkIsAdmin(user.id);
        if (isAdmin) {
          const redirectTo = searchParams.get('redirect') || '/admin';
          navigate(redirectTo, { replace: true });
        } else {
          toast.error('You do not have admin access');
          navigate('/', { replace: true });
        }
      }
    };
    checkAdmin();
  }, [user, navigate, searchParams]);

  const validateLoginField = (name: string, value: string) => {
    const newErrors = { ...errors };
    
    switch (name) {
      case 'email':
        if (!value) {
          newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          newErrors.email = 'Please enter a valid email';
        } else {
          delete newErrors.email;
        }
        break;
      case 'password':
        if (!value) {
          newErrors.password = 'Password is required';
        } else {
          delete newErrors.password;
        }
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginData({ ...loginData, [name]: value });
    if (errors[name]) {
      validateLoginField(name, value);
    }
  };

  const handleLoginBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    validateLoginField(e.target.name, e.target.value);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const isEmailValid = validateLoginField('email', loginData.email);
    const isPasswordValid = validateLoginField('password', loginData.password);

    if (!isEmailValid || !isPasswordValid) {
      return;
    }

    setLoading(true);

    try {
      const { data } = await signIn(loginData.email, loginData.password);
      
      // Check if user is admin
      if (data?.user) {
        const isAdmin = await checkIsAdmin(data.user.id);
        if (isAdmin) {
          toast.success('Admin login successful!');
          const redirectTo = searchParams.get('redirect') || '/admin';
          navigate(redirectTo, { replace: true });
        } else {
          await import('@/lib/supabase').then(m => m.signOut());
          toast.error('You do not have admin access. Please contact your administrator.');
        }
      }
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <div className="bg-primary/10 p-3 rounded-full">
                <Shield className="h-8 w-8 text-primary" />
              </div>
            </div>
            <h1 className="text-2xl font-bold mb-2">Admin Login</h1>
            <p className="text-sm text-muted-foreground">
              Access restricted to administrators only
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="admin-email"
                  name="email"
                  type="email"
                  value={loginData.email}
                  onChange={handleLoginChange}
                  onBlur={handleLoginBlur}
                  placeholder="Admin Email"
                  className={errors.email ? "border-destructive pl-10" : "pl-10"}
                  required
                />
              </div>
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="admin-password"
                  name="password"
                  type="password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  onBlur={handleLoginBlur}
                  placeholder="Password"
                  className={errors.password ? "border-destructive pl-10" : "pl-10"}
                  required
                />
              </div>
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password}</p>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold" 
              disabled={loading}
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'LOGIN'
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t text-center">
            <p className="text-xs text-muted-foreground mb-2">
              Admin accounts are created by database administrators.
            </p>
            <p className="text-xs text-muted-foreground">
              If you need admin access, please contact your system administrator.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLogin;

