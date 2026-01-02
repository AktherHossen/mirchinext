import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "@/lib/store";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { 
  MoreVertical, Lock, HelpCircle, 
  CreditCard, ChevronDown, ChevronUp, LogOut, Trash2
} from "lucide-react";
import { cn, formatEuro } from "@/lib/utils";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/supabase";
import { saveGuestCart } from "@/lib/guestStorage";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";

// Initialize Stripe
const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

// Inner checkout component that uses Stripe hooks
const CheckoutForm = ({ clientSecret: parentClientSecret }: { clientSecret: string | null }) => {
  const navigate = useNavigate();
  const { cart, getCartTotal, clearCart, getCartCount } = useStore();
  const { user } = useAuth();
  
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [useBillingAddress, setUseBillingAddress] = useState(true);
  const [newsletter, setNewsletter] = useState(true);
  const [saveInfo, setSaveInfo] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [showShippingDetails, setShowShippingDetails] = useState(false);
  const [useDifferentAddress, setUseDifferentAddress] = useState(false);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [hasSavedAddress, setHasSavedAddress] = useState(false);
  
  const stripe = useStripe();
  const elements = useElements();
  const [isStripeReady, setIsStripeReady] = useState(false);
  
  // Use clientSecret from parent
  const clientSecret = parentClientSecret;
  
  // Wait for Stripe to be fully ready before rendering Payment Element
  // Don't require clientSecret since we can use mode: 'payment' as fallback
  useEffect(() => {
    if (stripe && elements) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        setIsStripeReady(true);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setIsStripeReady(false);
    }
  }, [stripe, elements]);
  
  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    company: "",
    address: "",
    apartment: "",
    postalCode: "",
    city: "",
    phone: "",
    country: "Germany",
    discountCode: "",
  });
  
  const subtotal = getCartTotal();
  const itemCount = getCartCount();
  const shippingCost = subtotal >= 39 ? 0 : 4.99;
  const total = subtotal + shippingCost;
  // Show 7% of subtotal as tax (tax is included in product prices, just showing to customer)
  const taxIncluded = subtotal * 0.07;

  // Load user profile and address when user is logged in
  useEffect(() => {
    const loadUserProfile = async () => {
      if (!user?.id) return;
      
      setIsLoadingAddress(true);
      try {
        // Load user profile
        const { data: profile, error } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
          console.error('Error loading user profile:', error);
        }

        if (profile) {
          // Populate email
          setFormData(prev => ({
            ...prev,
            email: user.email || prev.email,
            phone: profile.phone || prev.phone,
          }));

          // Load address if exists
          if (profile.address && typeof profile.address === 'object') {
            const address = profile.address as any;
            // Check if address has required fields
            if (address.firstName && address.lastName && address.address && address.postalCode && address.city) {
              setFormData(prev => ({
                ...prev,
                firstName: address.firstName || prev.firstName,
                lastName: address.lastName || prev.lastName,
                address: address.address || prev.address,
                apartment: address.apartment || prev.apartment,
                postalCode: address.postalCode || prev.postalCode,
                city: address.city || prev.city,
                phone: address.phone || profile.phone || prev.phone,
                country: address.country || prev.country,
              }));
              // If address exists, don't show form by default
              setUseDifferentAddress(false);
              setIsEditingAddress(false);
              setHasSavedAddress(true);
            } else {
              // Address exists but incomplete, show form
              setUseDifferentAddress(true);
              setIsEditingAddress(true);
              setHasSavedAddress(false);
            }
          } else {
            // No address saved, show form directly (no "Use saved address" option)
            setUseDifferentAddress(true);
            setIsEditingAddress(true);
            setHasSavedAddress(false);
          }
        } else {
          // No profile exists, show form directly (no "Use saved address" option)
          setUseDifferentAddress(true);
          setIsEditingAddress(true);
          setHasSavedAddress(false);
          setFormData(prev => ({
            ...prev,
            email: user.email || prev.email,
          }));
        }
      } catch (error) {
        console.error('Error loading user profile:', error);
      } finally {
        setIsLoadingAddress(false);
      }
    };

    loadUserProfile();
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Save address to profile when user is logged in
  const saveAddressToProfile = async () => {
    if (!user?.id) return;
    if (!formData.firstName || !formData.lastName || !formData.address || 
        !formData.postalCode || !formData.city) {
      return; // Don't save incomplete addresses
    }

    setIsSavingAddress(true);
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
        .upsert({
          id: user.id,
          email: user.email,
          full_name: `${formData.firstName} ${formData.lastName}`.trim(),
          phone: formData.phone,
          address: addressData,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'id',
        });

      if (error) {
        console.error('Error saving address:', error);
        throw error;
      }
      return true;
    } catch (error) {
      console.error('Error saving address to profile:', error);
      throw error;
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handleLogout = async () => {
    try {
      // Save current cart to localStorage before logout so it's preserved for guest mode
      const currentCart = useStore.getState().cart || [];
      if (currentCart.length > 0) {
        saveGuestCart(currentCart);
      }
      
      await signOut();
      toast.success('Logged out successfully');
      // User will stay on the same page and act as guest user
      // The cart will be preserved from localStorage
    } catch (error: any) {
      toast.error('Failed to logout');
    }
  };

  const handleRemoveAddress = async () => {
    if (!user?.id) return;

    try {
      // Remove address from user profile
      const { error } = await supabase
        .from('user_profiles')
        .update({
          address: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) throw error;

      // Clear form data
      setFormData(prev => ({
        ...prev,
        firstName: '',
        lastName: '',
        address: '',
        apartment: '',
        postalCode: '',
        city: '',
        phone: '',
        country: 'Germany',
      }));

      // Update state to show form
      setHasSavedAddress(false);
      setIsEditingAddress(true);
      setUseDifferentAddress(true);

      toast.success('Address removed successfully');
    } catch (error: any) {
      console.error('Error removing address:', error);
      toast.error('Failed to remove address');
    }
  };

  // Handle express checkout (Apple Pay / Google Pay)
  const handleExpressCheckout = async (expressMethod: "applepay" | "googlepay") => {
    // Validate required fields
    if (!formData.email || !formData.firstName || !formData.lastName || 
        !formData.address || !formData.postalCode || !formData.city) {
      toast.error("Please fill all required fields");
      return;
    }

    // Set payment method first
    setPaymentMethod(expressMethod);
    
    // Wait a moment for Payment Element to update, then trigger payment
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Now trigger the payment flow (same as handlePlaceOrder)
    await handlePlaceOrder();
  };

  const handlePlaceOrder = async () => {
    if (!formData.email || !formData.firstName || !formData.lastName || 
        !formData.address || !formData.postalCode || !formData.city) {
      toast.error("Please fill all required fields");
      return;
    }

    setIsPlacingOrder(true);

    try {
      let paymentIntentId: string | null = null;
      
      // Process payment for card, Apple Pay, Google Pay, and Klarna (all handled by Stripe Payment Element)
      if (paymentMethod === "card" || paymentMethod === "applepay" || paymentMethod === "googlepay" || paymentMethod === "klarna") {
        if (!stripe || !elements) {
          throw new Error("Payment system not ready. Please wait a moment and try again.");
        }

        // IMPORTANT: Must call elements.submit() first to collect payment details
        const { error: submitError } = await elements.submit();
        
        if (submitError) {
          throw new Error(submitError.message || "Payment form validation failed");
        }

        // Confirm payment with Stripe
        // If we have clientSecret, use it; otherwise Stripe will use the payment intent from mode: 'payment'
        const confirmOptions: any = {
          elements,
          confirmParams: {
            return_url: `${window.location.origin}/`,
          },
          redirect: 'if_required',
        };

        // Only add clientSecret if we have it (otherwise mode: 'payment' handles it)
        if (clientSecret) {
          confirmOptions.clientSecret = clientSecret;
        }

        const { error: confirmError, paymentIntent } = await stripe.confirmPayment(confirmOptions);

        if (confirmError) {
          console.error('Stripe confirmation error:', confirmError);
          throw new Error(confirmError.message || "Payment failed. Please check your payment details and try again.");
        }

        if (!paymentIntent) {
          throw new Error("Payment confirmation failed. Please try again.");
        }

        if (paymentIntent.status !== 'succeeded' && paymentIntent.status !== 'processing') {
          throw new Error(`Payment status: ${paymentIntent.status}. Please try again or use a different payment method.`);
        }

        paymentIntentId = paymentIntent.id;
      }

      // Generate order number
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      // Create order (guest or user)
      const orderData: any = {
        order_number: orderNumber,
        user_id: user?.id || null,
        status: (paymentMethod === "card" || paymentMethod === "applepay" || paymentMethod === "googlepay" || paymentMethod === "klarna") && paymentIntentId ? 'paid' : 'pending',
        total_amount: total,
        shipping_cost: shippingCost,
        tax: 0, // Tax included in price
        payment_method: paymentMethod,
        shipping_address: {
          email: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          address: formData.address,
          apartment: formData.apartment,
          postalCode: formData.postalCode,
          city: formData.city,
          phone: formData.phone,
          country: formData.country,
        },
        billing_address: useBillingAddress ? null : {
          firstName: formData.firstName,
          lastName: formData.lastName,
          address: formData.address,
          apartment: formData.apartment,
          postalCode: formData.postalCode,
          city: formData.city,
          phone: formData.phone,
          country: formData.country,
        },
      };

      // Only include payment_intent_id if we have it (column may not exist in database yet)
      if (paymentIntentId) {
        orderData.payment_intent_id = paymentIntentId;
      }

      let order;
      let orderError;
      
      // Try to insert with payment_intent_id first
      const { data, error } = await supabase
        .from('orders')
        .insert(orderData)
        .select()
        .single();
      
      order = data;
      orderError = error;

      // If error is due to missing column, retry without payment_intent_id
      if (orderError && paymentIntentId && (
        orderError.message?.includes('payment_intent_id') || 
        orderError.message?.includes('column') ||
        orderError.code === '42703' // PostgreSQL undefined column error
      )) {
        console.warn('payment_intent_id column not found, inserting without it');
        delete orderData.payment_intent_id;
        const { data: retryData, error: retryError } = await supabase
          .from('orders')
          .insert(orderData)
          .select()
          .single();
        order = retryData;
        orderError = retryError;
      }

      if (orderError) {
        console.error('Order creation error:', orderError);
        // Check if it's an RLS policy error
        if (orderError.message?.includes('row-level security') || orderError.message?.includes('RLS') || orderError.code === '42501') {
          throw new Error('Permission denied. Please make sure you are logged in or contact support. If you are a guest, the database policy may need to be updated.');
        }
        throw orderError;
      }
      if (!order) throw new Error('Failed to create order');

      // Create order items
      const orderItems = cart.map(item => ({
        order_id: order.id,
        product_id: item.id,
        product_name: item.name,
        product_price: item.price,
        quantity: item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // Save address to user profile if user is logged in
      if (user?.id) {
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

          // Upsert user profile with address
          const { error: profileError } = await supabase
            .from('user_profiles')
            .upsert({
              id: user.id,
              email: user.email,
              full_name: `${formData.firstName} ${formData.lastName}`.trim(),
              phone: formData.phone,
              address: addressData,
              updated_at: new Date().toISOString(),
            }, {
              onConflict: 'id',
            });

          if (profileError) {
            console.error('Error saving address to profile:', profileError);
            // Don't fail the order if profile update fails
          } else {
            // Mark that address is now saved
            setHasSavedAddress(true);
          }
        } catch (error) {
          console.error('Error updating user profile:', error);
          // Don't fail the order if profile update fails
        }
      }

      toast.success("Order placed successfully!");
      clearCart();
      setTimeout(() => navigate("/"), 1500);
    } catch (error: any) {
      console.error('Error placing order:', error);
      
      // Provide more specific error messages
      let errorMessage = "Failed to place order. Please try again.";
      
      if (error.message) {
        errorMessage = error.message;
      } else if (error.code === '42501') {
        errorMessage = "Permission denied. Please refresh the page and try again.";
      } else if (error.message?.includes('row-level security')) {
        errorMessage = "Database permission error. Please contact support.";
      } else if (error.message?.includes('Payment')) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b">
          <div className="container mx-auto px-4 py-4">
            <Link to="/">
              <img 
                src="/mirchicart-logo.png" 
                alt="MIRCHICART" 
                className="h-12 w-auto object-contain"
              />
            </Link>
          </div>
        </div>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
            <Button onClick={() => navigate("/")}>Continue Shopping</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Logo Header */}
      <div className="border-b">
        <div className="container mx-auto px-4 py-4">
          <Link to="/">
            <img 
              src="/mirchicart-logo.png" 
              alt="MIRCHICART" 
              className="h-12 w-auto object-contain"
            />
          </Link>
        </div>
      </div>
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Checkout Forms */}
          <div className="lg:col-span-2 space-y-6">
            {/* Express Checkout */}
            <div className="space-y-3">
              <p className="text-sm font-medium">Express checkout</p>
              <p className="text-sm text-muted-foreground">Pay with 1 click</p>
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1 h-12 border-2 hover:bg-gray-50"
                  onClick={() => handleExpressCheckout("applepay")}
                  disabled={isPlacingOrder}
                >
                  <div className="flex items-center gap-2 justify-center">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                    </svg>
                    <span className="font-semibold">Pay</span>
                  </div>
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1 h-12 border-2 hover:bg-gray-50"
                  onClick={() => handleExpressCheckout("googlepay")}
                  disabled={isPlacingOrder}
                >
                  <div className="flex items-center gap-2 justify-center">
                    <div className="w-6 h-6 rounded-full bg-white border flex items-center justify-center">
                      <span className="text-black font-bold text-sm">G</span>
                    </div>
                    <span className="font-semibold">Pay</span>
                  </div>
                </Button>
              </div>
            </div>

            {/* Contact Section */}
            <Card className="border">
              <CardContent className="pt-6">
                {user ? (
                  // Signed-in user view
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-muted text-foreground">
                            {user.email?.[0]?.toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">{user.email}</span>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="inline-flex items-center justify-center rounded-sm hover:bg-muted cursor-pointer p-1">
                            <MoreVertical className="h-4 w-4 text-muted-foreground" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                            <LogOut className="mr-2 h-4 w-4" />
                            <span>Sign out</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <Separator />
                    {isLoadingAddress ? (
                      <div className="text-sm text-muted-foreground">Loading address...</div>
                    ) : (
                      <div>
                        {!isEditingAddress && hasSavedAddress && formData.address && formData.firstName && formData.lastName && (
                          <div className="flex items-center justify-between mb-2">
                            <Label className="text-sm text-muted-foreground">Ship to</Label>
                          </div>
                        )}
                        {!isEditingAddress && hasSavedAddress && formData.address && formData.firstName && formData.lastName ? (
                          <>
                            <div className="mt-2 bg-muted/50 border rounded-lg p-4 relative">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <p className="text-sm font-medium mb-1">
                                    {formData.firstName} {formData.lastName}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {formData.address}
                                    {formData.apartment && `, ${formData.apartment}`}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {formData.postalCode} {formData.city}, {formData.country === 'Germany' ? 'DE' : formData.country === 'Switzerland' ? 'CH' : formData.country === 'Austria' ? 'AT' : formData.country}
                                  </p>
                                  {formData.phone && (
                                    <p className="text-sm text-muted-foreground mt-1">{formData.phone}</p>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 text-green-600 border-green-600 hover:bg-green-50"
                                    onClick={() => {
                                      setIsEditingAddress(true);
                                      setUseDifferentAddress(true);
                                    }}
                                  >
                                    Edit
                                  </Button>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 w-8 p-0"
                                      >
                                        <MoreVertical className="h-4 w-4 text-muted-foreground" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem 
                                        onClick={handleRemoveAddress} 
                                        className="cursor-pointer text-destructive focus:text-destructive"
                                      >
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        <span>Remove address</span>
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              </div>
                            </div>
                            <Button
                              variant="link"
                              className="p-0 h-auto text-sm text-green-600 underline hover:text-green-700 mt-2"
                              onClick={() => {
                                setIsEditingAddress(true);
                                setUseDifferentAddress(true);
                              }}
                            >
                              + Use a different address
                            </Button>
                          </>
                        ) : hasSavedAddress ? (
                          <Button
                            variant="link"
                            className="p-0 h-auto text-sm text-green-600 underline hover:text-green-700 mt-2"
                            onClick={async () => {
                              setIsEditingAddress(false);
                              // Reload address from profile
                              if (user?.id) {
                                const { data } = await supabase
                                  .from('user_profiles')
                                  .select('address')
                                  .eq('id', user.id)
                                  .single();
                                
                                if (data?.address) {
                                  const addr = data.address as any;
                                  setFormData(prev => ({
                                    ...prev,
                                    firstName: addr.firstName || '',
                                    lastName: addr.lastName || '',
                                    address: addr.address || '',
                                    apartment: addr.apartment || '',
                                    postalCode: addr.postalCode || '',
                                    city: addr.city || '',
                                    phone: addr.phone || '',
                                    country: addr.country || 'Germany',
                                  }));
                                  setUseDifferentAddress(false);
                                }
                              }
                            }}
                          >
                            Use saved address
                          </Button>
                        ) : null}
                      </div>
                    )}
                  </div>
                ) : (
                  // Guest user view
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold">Contact</h2>
                      <Button 
                        variant="link" 
                        className="p-0 h-auto text-sm text-green-600 underline hover:text-green-700"
                        onClick={() => navigate('/auth')}
                      >
                        Sign in
                      </Button>
                    </div>
                    <div className="space-y-4">
                      <div className="relative">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="Enter your email"
                          className="pr-10"
                        />
                        <MoreVertical className="absolute right-3 top-9 h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="newsletter" 
                          checked={newsletter}
                          onCheckedChange={(checked) => setNewsletter(checked as boolean)}
                        />
                        <Label htmlFor="newsletter" className="text-sm font-normal cursor-pointer">
                          Email me with news and special offers
                        </Label>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Delivery Section */}
            {(!user || useDifferentAddress || isEditingAddress) && (
              <Card className="border">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Delivery information</h2>
                    {user && isEditingAddress && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          // Save address immediately
                          await saveAddressToProfile();
                          setHasSavedAddress(true);
                          setIsEditingAddress(false);
                          setUseDifferentAddress(false);
                          toast.success('Address saved successfully!');
                        }}
                        disabled={isSavingAddress || !formData.firstName || !formData.lastName || !formData.address || !formData.postalCode || !formData.city}
                      >
                        {isSavingAddress ? 'Saving...' : 'Save Address'}
                      </Button>
                    )}
                  </div>
                  {isSavingAddress && user && (
                    <div className="mb-4 text-sm text-green-600">
                      Saving address...
                    </div>
                  )}
                  <div className="space-y-4">
                     <div>
                       <Label htmlFor="country">Country/Region</Label>
                       <Input
                         id="country"
                         value="Germany"
                         disabled
                         className="mt-1"
                       />
                     </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName">First name</Label>
                        <Input
                          id="firstName"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          placeholder="First name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">Last name</Label>
                        <Input
                          id="lastName"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          placeholder="Last name"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="company" className="text-sm text-muted-foreground">Company (optional)</Label>
                      <Input
                        id="company"
                        name="company"
                        onChange={handleInputChange}
                        placeholder="Company"
                      />
                    </div>
                    <div>
                      <Label htmlFor="address">Street & House Number</Label>
                      <Input
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        placeholder="Street & House Number"
                      />
                    </div>
                    <div>
                      <Label htmlFor="apartment" className="text-sm text-muted-foreground">Apartment, suite, etc. (optional)</Label>
                      <Input
                        id="apartment"
                        name="apartment"
                        value={formData.apartment}
                        onChange={handleInputChange}
                        placeholder="Apartment, suite, etc."
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="postalCode">Postal code</Label>
                        <Input
                          id="postalCode"
                          name="postalCode"
                          value={formData.postalCode}
                          onChange={handleInputChange}
                          placeholder="Postal code"
                        />
                      </div>
                      <div>
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          placeholder="City"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-sm text-muted-foreground">Phone (optional)</Label>
                      <Input
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="Phone number"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Shipping Method */}
            <Card className="border">
              <CardContent className="pt-6">
                <h2 className="text-lg font-semibold mb-4">Shipping method</h2>
                <div className="border rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <span className="font-medium">Shipping with DHL (insured)</span>
                  </div>
                  <span className="font-semibold">{formatEuro(shippingCost)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Payment Section */}
            <Card className="border">
              <CardContent className="pt-6">
                <div className="mb-4">
                  <h2 className="text-lg font-semibold">Payment</h2>
                  <p className="text-sm text-muted-foreground">All transactions are secure and encrypted.</p>
                </div>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  <div className="space-y-4">
                    {/* Apple Pay */}
                    <div className={cn(
                      "border-2 rounded-lg p-4",
                      paymentMethod === "applepay" ? "border-primary" : "border-gray-200"
                    )}>
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="applepay" id="applepay" />
                        <Label htmlFor="applepay" className="cursor-pointer flex-1">
                          <div className="flex items-center gap-2">
                            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                            </svg>
                            <span className="font-semibold">Apple Pay</span>
                          </div>
                        </Label>
                      </div>
                    </div>

                    {/* Credit/Debit Card */}
                    <div className={cn(
                      "border-2 rounded-lg p-4",
                      paymentMethod === "card" ? "border-primary" : "border-gray-200"
                    )}>
                      <div className="flex items-center space-x-3 mb-4">
                        <RadioGroupItem value="card" id="card" />
                        <Label htmlFor="card" className="flex items-center gap-2 cursor-pointer flex-1">
                          <span>Credit / Debit Card</span>
                          <div className="flex items-center gap-1 ml-auto">
                            {/* Visa Icon */}
                            <div className="w-8 h-5 bg-white rounded border border-gray-200 flex items-center justify-center overflow-hidden shadow-sm">
                              <svg viewBox="0 0 84 54" className="w-full h-full">
                                <rect width="84" height="54" fill="#1434CB"/>
                                <text x="42" y="38" fontFamily="Arial, sans-serif" fontSize="24" fontWeight="700" fill="white" textAnchor="middle" letterSpacing="2">VISA</text>
                              </svg>
                            </div>
                            {/* Mastercard Icon */}
                            <div className="w-8 h-5 bg-white rounded border border-gray-200 flex items-center justify-center overflow-hidden shadow-sm">
                              <svg viewBox="0 0 84 54" className="w-full h-full">
                                <rect width="84" height="54" fill="white"/>
                                <circle cx="30" cy="27" r="14" fill="#EB001B"/>
                                <circle cx="54" cy="27" r="14" fill="#F79E1B"/>
                                <path d="M 30 13 A 14 14 0 0 1 54 13 A 14 14 0 0 1 54 41 A 14 14 0 0 1 30 41 Z" fill="#FF5F00" opacity="0.8"/>
                              </svg>
                            </div>
                            {/* American Express Icon */}
                            <div className="w-8 h-5 bg-white rounded border border-gray-200 flex items-center justify-center overflow-hidden shadow-sm">
                              <svg viewBox="0 0 84 54" className="w-full h-full">
                                <rect width="84" height="54" fill="#006FCF"/>
                                <text x="42" y="35" fontFamily="Arial, sans-serif" fontSize="11" fontWeight="700" fill="white" textAnchor="middle" letterSpacing="1">AMEX</text>
                              </svg>
                            </div>
                          </div>
                        </Label>
                      </div>
                      {(paymentMethod === "card" || paymentMethod === "applepay" || paymentMethod === "googlepay" || paymentMethod === "klarna") && (
                        <div className="space-y-4 pl-7">
                          {isStripeReady && stripe && elements ? (
                            <div className="space-y-2" id="stripe-payment-element">
                              <PaymentElement 
                                key={`${clientSecret || "payment-element"}-${paymentMethod}`}
                                options={{
                                  layout: "tabs",
                                  // Payment Element will automatically show Apple Pay/Google Pay/Klarna if available
                                  // No need to restrict paymentMethodTypes - let Stripe show all available options
                                }}
                              />
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <Lock className="h-3 w-3" />
                                Your payment information is secure and encrypted
                              </p>
                            </div>
                          ) : (
                            <div className="text-sm text-muted-foreground">Loading payment form...</div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Klarna */}
                    <div className={cn(
                      "border-2 rounded-lg p-4",
                      paymentMethod === "klarna" ? "border-primary" : "border-gray-200"
                    )}>
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="klarna" id="klarna" />
                        <Label htmlFor="klarna" className="flex items-center gap-2 cursor-pointer flex-1">
                          <span>Klarna - Pay now or later</span>
                        </Label>
                      </div>
                    </div>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Billing Address */}
            <Card className="border">
              <CardContent className="pt-6">
                <h2 className="text-lg font-semibold mb-4">Billing address</h2>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="billingAddressSame" 
                    checked={useBillingAddress}
                    onCheckedChange={(checked) => setUseBillingAddress(checked as boolean)}
                  />
                  <Label htmlFor="billingAddressSame" className="text-sm font-normal cursor-pointer">
                    Same as shipping address
                  </Label>
                </div>
                {!useBillingAddress && (
                  <Button variant="link" className="p-0 h-auto text-sm mt-2">
                    Use a different billing address
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Pay Button */}
            <Button
              onClick={handlePlaceOrder}
              className={cn(
                "w-full text-white",
                paymentMethod === "applepay" 
                  ? "bg-black hover:bg-black/90" 
                  : paymentMethod === "klarna"
                  ? "bg-[#ffb3c7] hover:bg-[#ff9bb3] text-black"
                  : "bg-primary hover:bg-primary/90"
              )}
              size="lg"
              disabled={isPlacingOrder}
            >
              {isPlacingOrder 
                ? "Processing..." 
                : paymentMethod === "applepay" 
                ? "Pay with Apple Pay"
                : paymentMethod === "klarna"
                ? "Pay with Klarna"
                : "Complete order"}
            </Button>

            {/* Footer Links */}
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground pt-4">
              <Link to="/returns" className="hover:underline">Refund policy</Link>
              <Link to="/shipping" className="hover:underline">Shipping</Link>
              <Link to="/privacy" className="hover:underline">Privacy policy</Link>
              <Link to="/terms" className="hover:underline">Terms of service</Link>
              <span className="hover:underline cursor-pointer">Imprint</span>
              <span className="hover:underline cursor-pointer">Cookies</span>
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 border">
              <CardContent className="pt-6">
                <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
                
                {/* Cart Items */}
                <div className="space-y-4 mb-6">
                  {cart.map((item) => (
                    <div key={item.id} className="flex gap-3 items-start">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-contain rounded-md bg-muted flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium mb-1 line-clamp-2">{item.name}</p>
                        <div className="flex items-baseline gap-2 flex-wrap mb-1">
                          {/* If is_offer = TRUE: Show offer price in RED, compare_at_price with strikethrough */}
                          {item.isOffer ? (
                            <>
                              <p className="text-xs" style={{ color: '#E53935' }}>
                                {formatEuro(item.price)}/{item.unit}
                              </p>
                              {item.compareAtPrice && (
                                <p className="text-xs text-muted-foreground line-through">
                                  {formatEuro(item.compareAtPrice)}/{item.unit}
                                </p>
                              )}
                            </>
                          ) : (
                            /* If is_offer = FALSE: Show normal price */
                            <>
                              <p className="text-xs text-muted-foreground">
                                {formatEuro(item.price)}/{item.unit}
                              </p>
                              {item.originalPrice && (
                                <p className="text-xs text-muted-foreground line-through">
                                  {formatEuro(item.originalPrice)}/{item.unit}
                                </p>
                              )}
                            </>
                          )}
                        </div>
                        <div className="flex items-baseline gap-2">
                          <p className="text-sm font-semibold">
                            {formatEuro(item.price * item.quantity)}
                          </p>
                          {((item.isOffer && item.compareAtPrice) || (!item.isOffer && item.originalPrice)) && (
                            <p className="text-xs text-muted-foreground line-through">
                              {formatEuro((item.isOffer ? item.compareAtPrice! : item.originalPrice!) * item.quantity)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                {/* Order Totals */}
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
                    <span className="font-medium">{formatEuro(subtotal)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1">
                      <span className="text-muted-foreground">Shipping</span>
                      <Popover>
                        <PopoverTrigger className="inline-flex items-center justify-center rounded-full hover:bg-muted cursor-pointer p-0.5 focus:outline-none">
                          <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" />
                        </PopoverTrigger>
                        <PopoverContent className="w-80" align="start">
                          <div className="space-y-3">
                            <h4 className="font-semibold text-sm">Shipping Information</h4>
                            <div className="space-y-2 text-sm text-muted-foreground">
                              <div>
                                <p className="font-medium text-foreground mb-1">Standard Delivery</p>
                                <ul className="space-y-1 ml-4 list-disc">
                                  <li>Free for orders €39+</li>
                                  <li>€4.99 for orders below €39</li>
                                </ul>
                              </div>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <span className="font-medium">
                      {shippingCost === 0 ? "FREE" : formatEuro(shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-2 border-t">
                    <span>Total</span>
                    <span>EUR {formatEuro(total)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Including {formatEuro(taxIncluded)} in taxes
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Checkout component that wraps the form with Stripe Elements
const Checkout = () => {
  const { cart, getCartTotal } = useStore();
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isLoadingClientSecret, setIsLoadingClientSecret] = useState(false);
  
  // Calculate total amount
  const subtotal = getCartTotal();
  const shippingCost = subtotal >= 39 ? 0 : 4.99;
  const total = subtotal + shippingCost;
  
  // Create payment intent when cart has items
  useEffect(() => {
    const createPaymentIntent = async () => {
      if (cart.length === 0 || clientSecret || isLoadingClientSecret) return;
      
      setIsLoadingClientSecret(true);
      try {
        const { data, error } = await supabase.functions.invoke('create-payment-intent', {
          body: {
            amount: total,
            currency: 'eur'
          }
        });

        if (error) {
          console.error('Error creating payment intent:', error);
          setIsLoadingClientSecret(false);
          return;
        }
        
        if (data?.error) {
          console.error('Payment intent error:', data.error);
          setIsLoadingClientSecret(false);
          return;
        }
        
        if (data?.clientSecret) {
          setClientSecret(data.clientSecret);
        }
      } catch (error: any) {
        console.error('Error creating payment intent:', error);
      } finally {
        setIsLoadingClientSecret(false);
      }
    };

    createPaymentIntent();
  }, [cart.length, total, clientSecret, isLoadingClientSecret]);
  
  // Check if Stripe is configured
  if (!stripePublishableKey) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Payment System Not Configured</h2>
          <p className="text-muted-foreground">Please add VITE_STRIPE_PUBLISHABLE_KEY to your .env file</p>
        </div>
      </div>
    );
  }
  
  if (!stripePromise) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Loading Payment System...</h2>
        </div>
      </div>
    );
  }
  
  // Always show checkout form immediately, create payment intent in background
  // Use mode: 'payment' with amount as fallback until clientSecret is ready
  const options: any = {
    appearance: {
      theme: 'stripe' as const,
    },
    // Payment Element automatically shows Apple Pay and Google Pay when available
    // No need to specify them explicitly in paymentMethodTypes
  };

  if (clientSecret) {
    // Use clientSecret when ready
    options.clientSecret = clientSecret;
  } else if (cart.length > 0) {
    // Use mode payment with actual amount while waiting for clientSecret
    const amount = Math.max(1, Math.round(total * 100));
    options.mode = 'payment';
    options.amount = amount;
    options.currency = 'eur';
  } else {
    // Empty cart case - use minimal amount (CheckoutForm will show empty cart)
    options.mode = 'payment';
    options.amount = 100; // 1 EUR in cents
    options.currency = 'eur';
  }

  return (
    <Elements stripe={stripePromise} options={options}>
      <CheckoutForm clientSecret={clientSecret} />
    </Elements>
  );
};

export default Checkout;
