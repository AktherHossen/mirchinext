import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { signIn, signUp, signInWithGoogle } from '@/lib/supabase';
import { toast } from 'sonner';
import { Loader2, Mail, Lock, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const mode = searchParams.get('mode') || 'login';
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>(mode as 'login' | 'signup');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  });

  const [signupData, setSignupData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
  });

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      const redirectTo = sessionStorage.getItem('redirectAfterLogin') || '/';
      sessionStorage.removeItem('redirectAfterLogin');
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate]);

  // Sync activeTab with URL param
  useEffect(() => {
    const urlMode = searchParams.get('mode');
    if (urlMode === 'signup') {
      setActiveTab('signup');
    } else {
      setActiveTab('login');
    }
    
    // Check for OAuth callback errors
    const error = searchParams.get('error');
    if (error) {
      const message = searchParams.get('message') || 'Authentication failed';
      toast.error(message);
      // Clean up URL params
      navigate('/auth?mode=' + (urlMode || 'login'), { replace: true });
    }
  }, [searchParams, navigate]);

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

  const validateSignupField = (name: string, value: string, compareValue?: string) => {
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
        } else if (value.length < 6) {
          newErrors.password = 'Password must be at least 6 characters';
        } else {
          delete newErrors.password;
        }
        break;
      case 'confirmPassword':
        if (!value) {
          newErrors.confirmPassword = 'Please confirm your password';
        } else if (value !== compareValue) {
          newErrors.confirmPassword = 'Passwords do not match';
        } else {
          delete newErrors.confirmPassword;
        }
        break;
      case 'fullName':
        if (!value.trim()) {
          newErrors.fullName = 'Full name is required';
        } else {
          delete newErrors.fullName;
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

  const handleSignupChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSignupData({ ...signupData, [name]: value });
    if (errors[name]) {
      if (name === 'confirmPassword') {
        validateSignupField(name, value, signupData.password);
      } else {
        validateSignupField(name, value);
      }
    }
  };

  const handleLoginBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    validateLoginField(e.target.name, e.target.value);
  };

  const handleSignupBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (e.target.name === 'confirmPassword') {
      validateSignupField(e.target.name, e.target.value, signupData.password);
    } else {
      validateSignupField(e.target.name, e.target.value);
    }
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
      await signIn(loginData.email, loginData.password);
      toast.success('Logged in successfully!');
      
      const redirectTo = sessionStorage.getItem('redirectAfterLogin') || '/';
      sessionStorage.removeItem('redirectAfterLogin');
      navigate(redirectTo, { replace: true });
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const isEmailValid = validateSignupField('email', signupData.email);
    const isPasswordValid = validateSignupField('password', signupData.password);
    const isConfirmPasswordValid = validateSignupField('confirmPassword', signupData.confirmPassword, signupData.password);
    const isFullNameValid = validateSignupField('fullName', signupData.fullName);

    if (!isEmailValid || !isPasswordValid || !isConfirmPasswordValid || !isFullNameValid) {
      return;
    }

    setLoading(true);

    try {
      await signUp(signupData.email, signupData.password, {
        full_name: signupData.fullName,
      });
      
      toast.success('Account created! Please check your email to verify your account.');
      setActiveTab('login');
      navigate('/auth?mode=login', { replace: true });
      toast.info('Please check your email to verify your account before logging in.');
    } catch (error: any) {
      console.error('Signup error:', error);
      toast.error(error.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      // Save where to redirect after login
      const currentPath = window.location.pathname + window.location.search;
      if (currentPath !== '/auth' && currentPath !== '/auth?mode=login' && currentPath !== '/auth?mode=signup') {
        sessionStorage.setItem('redirectAfterLogin', currentPath);
      }
      
      const result = await signInWithGoogle();
      
      // Redirect to Google OAuth page
      if (result?.url) {
        window.location.href = result.url;
      } else {
        throw new Error('No OAuth URL returned');
      }
    } catch (error: any) {
      console.error('Google login error:', error);
      toast.error(error.message || 'Failed to sign in with Google');
      setLoading(false);
    }
  };

  if (user) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-background">
      <Header hideSearchBar={true} />
      <div className="flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            {/* Header */}
            <h1 className="text-2xl font-bold text-center mb-6">ACCOUNT LOGIN</h1>

            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              <Button
                type="button"
                variant={activeTab === 'login' ? 'default' : 'outline'}
                className={cn(
                  "flex-1",
                  activeTab === 'login' 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-background"
                )}
                onClick={() => {
                  setActiveTab('login');
                  navigate('/auth?mode=login', { replace: true });
                }}
              >
                Login
              </Button>
              <Button
                type="button"
                variant={activeTab === 'signup' ? 'default' : 'outline'}
                className={cn(
                  "flex-1",
                  activeTab === 'signup' 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-background"
                )}
                onClick={() => {
                  setActiveTab('signup');
                  navigate('/auth?mode=signup', { replace: true });
                }}
              >
                Create Account
              </Button>
            </div>

            {/* Description */}
            <p className="text-sm text-muted-foreground text-center mb-6">
              Log in to create shopping lists, access exclusive offers, & manage your orders.
            </p>

            {/* Google Login Button */}
            <Button
              type="button"
              variant="outline"
              className="w-full mb-4"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </Button>

            <div className="relative mb-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
              </div>
            </div>

            {/* Login Form */}
            {activeTab === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="login-email"
                      name="email"
                      type="email"
                      value={loginData.email}
                      onChange={handleLoginChange}
                      onBlur={handleLoginBlur}
                      placeholder="Email"
                      className={cn("pl-10", errors.email && "border-destructive")}
                      required
                    />
                  </div>
                  {errors.email && (
                    <p className="text-sm text-destructive">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="login-password"
                      name="password"
                      type="password"
                      value={loginData.password}
                      onChange={handleLoginChange}
                      onBlur={handleLoginBlur}
                      placeholder="Password"
                      className={cn("pl-10", errors.password && "border-destructive")}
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
                    'SIGN IN'
                  )}
                </Button>
              </form>
            )}

            {/* Signup Form */}
            {activeTab === 'signup' && (
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-fullName">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="signup-fullName"
                      name="fullName"
                      type="text"
                      value={signupData.fullName}
                      onChange={handleSignupChange}
                      onBlur={handleSignupBlur}
                      placeholder="Full Name"
                      className={cn("pl-10", errors.fullName && "border-destructive")}
                      required
                    />
                  </div>
                  {errors.fullName && (
                    <p className="text-sm text-destructive">{errors.fullName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="signup-email"
                      name="email"
                      type="email"
                      value={signupData.email}
                      onChange={handleSignupChange}
                      onBlur={handleSignupBlur}
                      placeholder="Email"
                      className={cn("pl-10", errors.email && "border-destructive")}
                      required
                    />
                  </div>
                  {errors.email && (
                    <p className="text-sm text-destructive">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="signup-password"
                      name="password"
                      type="password"
                      value={signupData.password}
                      onChange={handleSignupChange}
                      onBlur={handleSignupBlur}
                      placeholder="Password"
                      className={cn("pl-10", errors.password && "border-destructive")}
                      required
                      minLength={6}
                    />
                  </div>
                  {errors.password && (
                    <p className="text-sm text-destructive">{errors.password}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="signup-confirmPassword"
                      name="confirmPassword"
                      type="password"
                      value={signupData.confirmPassword}
                      onChange={handleSignupChange}
                      onBlur={handleSignupBlur}
                      placeholder="Confirm Password"
                      className={cn("pl-10", errors.confirmPassword && "border-destructive")}
                      required
                      minLength={6}
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-sm text-destructive">{errors.confirmPassword}</p>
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
                      Creating account...
                    </>
                  ) : (
                    'CREATE ACCOUNT'
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;



