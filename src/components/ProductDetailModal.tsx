import { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Heart, Plus, Minus, X } from 'lucide-react';
import { useProduct, useProducts } from '@/hooks/useProducts';
import { useStore } from '@/lib/store';
import { toast } from 'sonner';
import { cn, formatEuro } from '@/lib/utils';
import { SEOHead } from '@/components/SEOHead';

export const ProductDetailModal = () => {
  const { selectedProductId, isProductModalOpen, closeProductModal, addToCart, wishlist, toggleWishlist, cart, updateQuantity, openProductModal } = useStore();
  const { product, loading } = useProduct(selectedProductId || '');
  const { products } = useProducts();
  const [quantity, setQuantity] = useState(1);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

  // Reset quantity to 1 when product changes
  useEffect(() => {
    setQuantity(1);
    setIsDescriptionExpanded(false);
  }, [selectedProductId]);

  if (!product) return null;

  const isInWishlist = wishlist.includes(product.id);
  const cartItem = cart.find(item => item.id === product.id);
  const quantityInCart = cartItem?.quantity || 0;
  
  // Get related products based on variant SKU codes from Excel
  // Find products that:
  // 1. Have this product's SKU in their variant_skus array, OR
  // 2. Have their SKU in this product's variant_skus array
  const currentProductSku = product.sku;
  const currentProductVariantSkus = product.variantSkus || [];
  
  const allProductsByBrand = products
    .filter(p => {
      if (p.id === product.id) return false;
      
      const pSku = p.sku;
      const pVariantSkus = p.variantSkus || [];
      
      // Check if this product's SKU is in p's variant list
      const isInPVariants = currentProductSku && pVariantSkus.includes(currentProductSku);
      
      // Check if p's SKU is in this product's variant list
      const isPInThisVariants = pSku && currentProductVariantSkus.includes(pSku);
      
      return isInPVariants || isPInThisVariants;
    })
    .sort((a, b) => {
      // Sort by unit size (extract numeric value)
      const aSize = parseFloat(String(a.unit).replace(/[^0-9.]/g, '') || '0');
      const bSize = parseFloat(String(b.unit).replace(/[^0-9.]/g, '') || '0');
      return aSize - bSize;
    });
  
  // Include current product in the list for display
  const allProductsWithCurrent = [product, ...allProductsByBrand].sort((a, b) => {
    const aSize = parseFloat(String(a.unit).replace(/[^0-9.]/g, '') || '0');
    const bSize = parseFloat(String(b.unit).replace(/[^0-9.]/g, '') || '0');
    return aSize - bSize;
  });
  
  // Get related products by brand name (same brand, different sizes) - excluding current
  const relatedProductsByBrand = allProductsByBrand.filter(p => p.id !== product.id);
  
  const relatedProducts = products
    .filter(p => p.category === product.category && p.id !== product.id && p.brandName !== product.brandName)
    .slice(0, 3);


  const handleAddToCart = () => {
    if (product) {
      addToCart(product as any, quantity);
      setQuantity(1); // Reset to 1 after adding
    }
  };

  const handleToggleWishlist = () => {
    toggleWishlist(product.id);
    toast.success(
      isInWishlist ? 'Removed from wishlist' : 'Added to wishlist'
    );
  };


  return (
    <>
      <SEOHead product={product} />
      <Dialog open={isProductModalOpen} onOpenChange={(open) => !open && closeProductModal()}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto p-0 [&>button]:hidden">
          <div className="relative">
          {/* Close Button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 z-10 bg-background/80 backdrop-blur-sm"
            onClick={closeProductModal}
          >
            <X className="h-4 w-4" />
          </Button>

          <div className="grid md:grid-cols-2 gap-6 p-6">
            {/* Left Side - Product Image */}
            <div className="space-y-4">
              <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain"
                  loading="eager"
                  decoding="async"
                />
                {product.discount && (
                  <Badge className="absolute top-4 left-4 bg-orange-500 text-white">
                    {product.discount}% OFF
                  </Badge>
                )}
              </div>
            </div>

            {/* Right Side - Product Info */}
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold mb-1">{product.name}</h1>
                {product.perKgPrice && (
                  <p className="text-sm text-muted-foreground">
                    {formatEuro(product.perKgPrice)}/kg
                  </p>
                )}
              </div>

              {/* Price - Always visible */}
              <div className="flex items-baseline gap-3 flex-wrap">
                {/* If is_offer = TRUE: Show offer price in RED, compare_at_price with strikethrough */}
                {product.isOffer ? (
                  <>
                    <span className="text-3xl font-bold" style={{ color: '#E53935' }}>
                      {formatEuro(product.price)}
                    </span>
                    {product.compareAtPrice && (
                      <span className="text-lg text-muted-foreground line-through">
                        MRP {formatEuro(product.compareAtPrice)}
                      </span>
                    )}
                  </>
                ) : (
                  /* If is_offer = FALSE: Show normal price */
                  <>
                    <span className="text-3xl font-bold text-primary">
                      {formatEuro(product.price)}
                    </span>
                    {product.originalPrice && (
                      <span className="text-lg text-muted-foreground line-through">
                        MRP {formatEuro(product.originalPrice)}
                      </span>
                    )}
                  </>
                )}
              </div>

              {/* Size Selector - All Products with Same Base Name */}
              {allProductsByBrand.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Size:</label>
                  <div className="flex flex-wrap gap-2">
                    {/* All products including current - highlight selected */}
                    {allProductsWithCurrent.map((sizeProduct) => {
                      // Use perKgPrice from product if available, otherwise calculate it
                      const sizePricePerKg = sizeProduct.perKgPrice || (() => {
                        const sizeUnit = String(sizeProduct.unit || 'kg');
                        const sizeWeight = parseFloat(sizeUnit.replace(/[^0-9.]/g, '') || '1');
                        const sizePrice = sizeProduct.price || 0;
                        return sizeWeight > 0 && sizePrice ? sizePrice / sizeWeight : sizePrice;
                      })();
                      const isSelected = sizeProduct.id === product.id;
                      
                      return (
                        <button
                          key={sizeProduct.id}
                          onClick={() => {
                            // Smooth transition - just update the product ID without closing modal
                            openProductModal(sizeProduct.id);
                          }}
                          className={cn(
                            "p-3 rounded-lg text-left min-w-[100px]",
                            isSelected 
                              ? "bg-green-500 text-white shadow-md" 
                              : "bg-gray-100 hover:bg-gray-200"
                          )}
                        >
                          <div className={cn(
                            "font-semibold text-sm",
                            isSelected ? "text-white" : "text-gray-900"
                          )}>
                            {sizeProduct.unit}
                          </div>
                          <div className={cn(
                            "text-xs mt-1",
                            isSelected ? "opacity-90" : "text-gray-600"
                          )}>
                            {formatEuro(sizePricePerKg)} / kg
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Stock Status */}
              <div>
                {product.inStock ? (
                  <Badge className="bg-green-500 text-white">In Stock</Badge>
                ) : (
                  <Badge variant="destructive">Out of Stock</Badge>
                )}
              </div>

              {/* Quantity Selector and Buy Now */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 border rounded-md">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1 || !product.inStock}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <div className="flex-1 text-center min-w-[80px]">
                    <span className="text-sm font-medium">{quantityInCart > 0 ? quantityInCart : quantity}</span>
                    <span className="text-xs block text-muted-foreground">in bag</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10"
                    onClick={() => setQuantity(quantity + 1)}
                    disabled={!product.inStock}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                  size="lg"
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                >
                  Add to bag
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-12 w-12"
                  onClick={handleToggleWishlist}
                >
                  <Heart
                    className={cn(
                      "h-5 w-5",
                      isInWishlist && "fill-red-500 text-red-500"
                    )}
                  />
                </Button>
              </div>

              {/* Product Details Tabs */}
              <Tabs defaultValue="description" className="mt-4">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="description">Description</TabsTrigger>
                  <TabsTrigger value="nutrition">Nutrition Info</TabsTrigger>
                </TabsList>
                <TabsContent value="description" className="mt-4">
                  <div className="prose max-w-none text-sm">
                    <p className={cn(
                      "text-muted-foreground leading-relaxed",
                      !isDescriptionExpanded && "line-clamp-2"
                    )}>
                      {product.description}
                    </p>
                    {product.description && product.description.length > 100 && (
                      <button
                        onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                        className="mt-2 text-sm text-primary hover:underline font-medium"
                      >
                        {isDescriptionExpanded ? 'Read less' : 'Read more'}
                      </button>
                    )}
                  </div>
                </TabsContent>
                <TabsContent value="nutrition" className="mt-4">
                  {product.nutritionInfo ? (
                    (() => {
                      // Handle different formats from Excel
                      let nutritionData: any = product.nutritionInfo;
                      
                      // If it's a string, try to parse it
                      if (typeof nutritionData === 'string') {
                        try {
                          nutritionData = JSON.parse(nutritionData);
                        } catch {
                          // If not JSON, display as text
                          return (
                            <div className="text-sm text-muted-foreground leading-relaxed">
                              {nutritionData}
                            </div>
                          );
                        }
                      }
                      
                      // If it has a description field (from Excel text format)
                      if (nutritionData.description) {
                        return (
                          <div className="text-sm text-muted-foreground leading-relaxed">
                            {nutritionData.description}
                          </div>
                        );
                      }
                      
                      // Display as structured data (calories, protein, carbs, fat)
                      const nutritionFields = [
                        { key: 'calories', label: 'Calories' },
                        { key: 'protein', label: 'Protein' },
                        { key: 'carbs', label: 'Carbs' },
                        { key: 'fat', label: 'Fat' }
                      ];
                      
                      // Filter to only show fields that have values
                      const fieldsWithValues = nutritionFields.filter(field => 
                        nutritionData[field.key] !== undefined && 
                        nutritionData[field.key] !== null && 
                        nutritionData[field.key] !== ''
                      );
                      
                      if (fieldsWithValues.length === 0) {
                        // If no standard fields, display all key-value pairs
                        return (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {Object.entries(nutritionData).map(([key, value]: [string, any]) => (
                              <div key={key} className="border rounded-lg p-3 text-center">
                                <div className="text-xl font-bold text-primary mb-1">
                                  {value}
                                </div>
                                <div className="text-xs text-muted-foreground capitalize">
                                  {key.replace(/_/g, ' ')}
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      }
                      
                      return (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {fieldsWithValues.map((field) => (
                            <div key={field.key} className="border rounded-lg p-3 text-center">
                              <div className="text-xl font-bold text-primary mb-1">
                                {nutritionData[field.key]}
                              </div>
                              <div className="text-xs text-muted-foreground">{field.label}</div>
                            </div>
                          ))}
                        </div>
                      );
                    })()
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Nutrition information not available for this product.
                    </p>
                  )}
                </TabsContent>
              </Tabs>

              {/* Frequently Bought Together */}
              {relatedProducts.length > 0 && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="text-lg font-semibold mb-4">Frequently Bought Together</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {relatedProducts.map((relatedProduct) => (
                      <div key={relatedProduct.id} className="cursor-pointer" onClick={() => {
                        closeProductModal();
                        setTimeout(() => {
                          openProductModal(relatedProduct.id);
                        }, 300);
                      }}>
                        <img
                          src={relatedProduct.image}
                          alt={relatedProduct.name}
                          className="w-full h-24 object-contain rounded-md bg-muted mb-2"
                          loading="lazy"
                          decoding="async"
                        />
                        <p className="text-xs line-clamp-2">{relatedProduct.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
};

