import { X, Plus, Minus, ShoppingBag, Package } from 'lucide-react';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Input } from './ui/input';
import { useStore } from '@/lib/store';
import { cn, formatEuro } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

export const CartSidebar = () => {
  const { cart, isCartOpen, setCartOpen, updateQuantity, removeFromCart, getCartTotal } = useStore();
  const subtotal = getCartTotal();
  const FREE_DELIVERY_THRESHOLD = 39;
  const deliveryCharge = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 4.99;
  const total = subtotal + deliveryCharge;
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPercentage = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  const handleRemove = (productId: string, productName: string) => {
    removeFromCart(productId);
    toast.success(`${productName} removed from cart`);
  };

  return (
    <>
      {/* Overlay */}
      {isCartOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
          onClick={() => setCartOpen(false)}
        />
      )}

      {/* Cart Sidebar */}
      <aside
        className={cn(
          "fixed right-0 top-0 z-50 h-screen w-full sm:w-96 border-l bg-background transition-transform duration-300",
          isCartOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Shopping Cart ({cart.length})
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCartOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <ShoppingBag className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">Your cart is empty</h3>
              <p className="text-muted-foreground mb-6">
                Add items to get started
              </p>
              <Button onClick={() => setCartOpen(false)}>
                Continue Shopping
              </Button>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                  {cart.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-20 w-20 rounded-md object-cover"
                      />
                      <div className="flex-1 space-y-1">
                        <h4 className="font-medium text-sm line-clamp-2">
                          {item.name}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {item.unit}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-baseline gap-2 flex-wrap">
                            {/* If is_offer = TRUE: Show offer price in RED, compare_at_price with strikethrough */}
                            {item.isOffer ? (
                              <>
                                <span className="font-semibold" style={{ color: '#E53935' }}>
                                  {formatEuro(item.price)}
                                </span>
                                {item.compareAtPrice && (
                                  <span className="text-xs text-muted-foreground line-through">
                                    {formatEuro(item.compareAtPrice)}
                                  </span>
                                )}
                              </>
                            ) : (
                              /* If is_offer = FALSE: Show normal price */
                              <>
                                <span className="font-semibold text-primary">
                                  {formatEuro(item.price)}
                                </span>
                                {item.originalPrice && (
                                  <span className="text-xs text-muted-foreground line-through">
                                    {formatEuro(item.originalPrice)}
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center font-medium">
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-destructive hover:text-destructive"
                          onClick={() => handleRemove(item.id, item.name)}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Coupon */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Input placeholder="Enter coupon code" />
                  <Button variant="outline">Apply</Button>
                </div>
              </div>

              {/* Summary */}
              <div className="border-t p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>{formatEuro(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Delivery Charges</span>
                  <span className={deliveryCharge === 0 ? "text-green-600 font-semibold" : ""}>
                    {deliveryCharge === 0 ? "FREE" : formatEuro(deliveryCharge)}
                  </span>
                </div>
                {subtotal < FREE_DELIVERY_THRESHOLD && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center gap-2 text-sm">
                      <Package className="h-4 w-4 text-amber-700" />
                      <span className="text-muted-foreground">
                        Only <span className="font-bold text-blue-600">{formatEuro(remainingForFreeDelivery)}</span> more to unlock <span className="font-semibold">FREE delivery</span>
                      </span>
                    </div>
                    <div className="relative h-2 w-full overflow-hidden rounded-full bg-gray-200">
                      <div 
                        className="h-full bg-green-400 transition-all duration-300 ease-out rounded-full"
                        style={{ width: `${progressPercentage}%` }}
                      />
                    </div>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span className="text-primary">{formatEuro(total)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <div className="border-t p-4">
                <Link to="/checkout" onClick={() => setCartOpen(false)}>
                  <Button className="w-full bg-secondary hover:bg-secondary/90" size="lg">
                    Proceed to Checkout
                  </Button>
                </Link>
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
};
