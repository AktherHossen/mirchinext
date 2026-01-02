import { useState, useEffect, useRef } from 'react';
import { Heart, Plus, Minus, Star, Zap, CheckCircle2, ShoppingBag } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Product } from '@/lib/store';
import { useStore } from '@/lib/store';
import { cn, formatEuro } from '@/lib/utils';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export const ProductCard = ({ product, className }: ProductCardProps) => {
  const { addToCart, wishlist, toggleWishlist, cart, updateQuantity, openProductModal } = useStore();
  const isInWishlist = wishlist.includes(product.id);
  const cartItem = cart.find(item => item.id === product.id);
  const quantityInCart = cartItem?.quantity || 0;
  const [justAdded, setJustAdded] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const prevQuantityRef = useRef(0);

  // Trigger celebration animation when quantity increases
  useEffect(() => {
    if (quantityInCart > prevQuantityRef.current && quantityInCart > 0) {
      setJustAdded(true);
      setIsAnimating(true);
      const timer = setTimeout(() => {
        setJustAdded(false);
        setIsAnimating(false);
      }, 800);
      prevQuantityRef.current = quantityInCart;
      return () => clearTimeout(timer);
    }
    prevQuantityRef.current = quantityInCart;
  }, [quantityInCart]);

  const handleProductClick = (e: React.MouseEvent) => {
    e.preventDefault();
    openProductModal(product.id);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(product);
  };

  const handleIncreaseQuantity = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (quantityInCart === 0) {
      addToCart(product);
    } else {
      updateQuantity(product.id, quantityInCart + 1);
    }
  };

  const handleDecreaseQuantity = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (quantityInCart > 1) {
      updateQuantity(product.id, quantityInCart - 1);
    } else {
      updateQuantity(product.id, 0);
      toast.success(`${product.name} removed from cart`);
    }
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWishlist(product.id);
    toast.success(
      isInWishlist ? 'Removed from wishlist' : 'Added to wishlist'
    );
  };

  return (
    <div
      className={cn(
        "group relative bg-card border rounded-lg overflow-hidden transition-all hover:shadow-lg",
        className
      )}
    >
      {/* Badges */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
        {/* Best Seller Badge */}
        {product.bestSeller && (
          <Badge className="bg-primary text-primary-foreground">
            Best Seller
          </Badge>
        )}
        {/* Discount Badge - Show for offers (is_offer = TRUE) */}
        {product.isOffer && (product.discountValue || product.discount) && (
          <Badge className="bg-secondary">
            {product.discountValue ? `${product.discountValue}% OFF` : `${product.discount}% OFF`}
          </Badge>
        )}
        {/* Discount Badge - Show for non-offer products with discount */}
        {!product.isOffer && product.discount && (
          <Badge className="bg-secondary">
            {product.discount}% OFF
          </Badge>
        )}
      </div>

      {/* Wishlist Button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 right-2 z-10 bg-background/80 backdrop-blur-sm hover:bg-background"
        onClick={handleToggleWishlist}
      >
        <Heart
          className={cn(
            "h-4 w-4",
            isInWishlist && "fill-red-500 text-red-500"
          )}
        />
      </Button>

      {/* Product Image - Clickable */}
      <div onClick={handleProductClick} className="cursor-pointer">
        <div className="relative h-40 overflow-hidden bg-muted">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-contain transition-transform group-hover:scale-110"
            loading="lazy"
            decoding="async"
          />
          {!product.inStock && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
              <span className="text-lg font-semibold">Out of Stock</span>
            </div>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="p-3 space-y-2">
        <div onClick={handleProductClick} className="cursor-pointer">
          <div>
            <h3 className="font-medium line-clamp-2 text-sm hover:text-primary transition-colors">
              {product.name}
            </h3>
            {product.perKgPrice && (
              <p className="text-xs text-muted-foreground mt-1">
                {formatEuro(product.perKgPrice)}/kg
              </p>
            )}
          </div>
        </div>

        {/* Price - Always visible */}
        <div className="flex items-baseline gap-2 flex-wrap">
          {/* If is_offer = TRUE: Show offer price in RED, compare_at_price with strikethrough */}
          {product.isOffer ? (
            <>
              <span className="text-base font-bold" style={{ color: '#E53935' }}>
                {formatEuro(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatEuro(product.compareAtPrice)}
                </span>
              )}
            </>
          ) : (
            /* If is_offer = FALSE: Show normal price */
            <>
              <span className="text-base font-bold text-foreground">
                {formatEuro(product.price)}
              </span>
              {/* Show originalPrice with strikethrough if available (for non-offer products) */}
              {product.originalPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatEuro(product.originalPrice)}
                </span>
              )}
            </>
          )}
        </div>

        {/* Add to Bag Button or Quantity Selector */}
        <div 
          className="w-full h-9 relative overflow-visible"
          onClick={(e) => e.stopPropagation()}
        >
        {quantityInCart > 0 ? (
          <div 
              className={cn(
                "flex items-center justify-between gap-1 bg-gradient-to-r from-green-600 via-green-500 to-green-600 hover:from-green-700 hover:via-green-600 hover:to-green-700 text-white rounded-md h-full px-1.5 transition-all duration-300 ease-out shadow-lg hover:shadow-xl relative overflow-hidden",
                isAnimating && "animate-pulse ring-2 ring-green-400 ring-opacity-75"
              )}
              style={{
                backgroundSize: '200% 100%',
                animation: isAnimating ? 'shimmer 1s ease-in-out' : undefined,
              }}
            >
              {/* Celebration sparkles */}
              {justAdded && (
                <>
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <CheckCircle2 className={cn(
                      "h-5 w-5 text-white absolute transition-all duration-500",
                      justAdded ? "scale-150 opacity-0 animate-ping" : "scale-0 opacity-0"
                    )} />
                  </div>
                  {/* Sparkle particles */}
                  <div className="absolute inset-0 pointer-events-none">
                    {[...Array(6)].map((_, i) => (
                      <Star
                        key={i}
                        className="absolute text-yellow-300 h-3 w-3 fill-yellow-300 animate-ping"
                        style={{
                          animationDelay: `${i * 0.1}s`,
                          animationDuration: '0.8s',
                          top: `${20 + (i % 3) * 30}%`,
                          left: `${15 + (i * 15) % 70}%`,
                        }}
                      />
                    ))}
                  </div>
                </>
              )}
              
              {/* Animated gradient background */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              
            <Button
              variant="ghost"
              size="icon"
                className="h-7 w-7 text-white hover:bg-white/20 hover:text-white active:scale-90 transition-all duration-150 relative z-10 rounded-full"
              onClick={handleDecreaseQuantity}
              disabled={!product.inStock}
            >
                <Minus className="h-3.5 w-3.5" />
            </Button>
              <div className="flex-1 text-center min-w-[55px] relative z-10">
                <span className={cn(
                  "text-sm font-bold block leading-tight transition-all duration-300",
                  justAdded && "scale-125 text-yellow-200 animate-bounce"
                )}>
                  {quantityInCart}
                </span>
                <span className="text-[10px] block leading-tight opacity-90">in bag</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
                className="h-7 w-7 text-white hover:bg-white/20 hover:text-white active:scale-90 transition-all duration-150 relative z-10 rounded-full"
              onClick={handleIncreaseQuantity}
              disabled={!product.inStock}
            >
                <Plus className={cn(
                  "h-3.5 w-3.5 transition-transform duration-200",
                  justAdded && "rotate-180 scale-125"
                )} />
            </Button>
          </div>
        ) : (
          <Button
              className="w-full bg-gradient-to-r from-green-600 via-green-500 to-green-600 hover:from-green-700 hover:via-green-600 hover:to-green-700 active:scale-[0.96] text-white h-full transition-all duration-300 shadow-md hover:shadow-xl font-semibold rounded-md group relative overflow-hidden"
            size="sm"
            onClick={handleAddToCart}
            disabled={!product.inStock}
              style={{
                backgroundSize: '200% 100%',
              }}
          >
              {/* Animated shimmer effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              
              <span className="relative flex items-center justify-center gap-1.5 z-10">
                {product.discount && product.discount > 15 ? (
                  <Zap className="h-4 w-4 group-hover:rotate-12 group-hover:scale-110 transition-transform duration-300" />
                ) : (
                  <ShoppingBag className="h-4 w-4 group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-300" />
            )}
                <span className="group-hover:translate-x-0.5 transition-transform duration-200">
            Add to bag
                </span>
              </span>
          </Button>
        )}
        </div>
        
        <style>{`
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
        `}</style>
      </div>
    </div>
  );
};
