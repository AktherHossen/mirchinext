import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CartSidebar } from '@/components/CartSidebar';
import { FloatingCartSummary } from '@/components/FloatingCartSummary';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Heart, Plus, Minus, ChevronRight, Package, Truck, CheckCircle2 } from 'lucide-react';
import { useProduct, useProducts } from '@/hooks/useProducts';
import { useStore } from '@/lib/store';
import { toast } from 'sonner';
import { cn, formatEuro } from '@/lib/utils';
import { SEOHead } from '@/components/SEOHead';

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { product, loading, error: productError } = useProduct(id || '');
  const { products, loading: productsLoading } = useProducts();
  const { addToCart, wishlist, toggleWishlist, cart } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

  // Reset quantity when product changes
  useEffect(() => {
    setQuantity(1);
    setIsDescriptionExpanded(false);
  }, [id]);

  // Error boundary effect
  useEffect(() => {
    if (productError) {
      console.error('Product error:', productError);
      setError(productError.message);
    }
  }, [productError]);

  // Show loading state
  if (loading || productsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading product...</p>
        </div>
      </div>
    );
  }

  // Show error or not found state
  if (error || productError || !product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Product not found</h1>
            {(error || productError) && (
              <p className="text-muted-foreground mb-4">Error: {error || productError?.message}</p>
            )}
            <Button onClick={() => navigate('/')}>Return to Home</Button>
          </div>
        </div>
      </div>
    );
  }


  const isInWishlist = (wishlist || []).includes(product.id);
  const cartItem = (cart || []).find(item => item.id === product.id);
  const quantityInCart = cartItem?.quantity || 0;
  
  // Get related products based on variant SKU codes from Excel
  // Find products that:
  // 1. Have this product's SKU in their variant_skus array, OR
  // 2. Have their SKU in this product's variant_skus array
  const currentProductSku = product.sku;
  const currentProductVariantSkus = product.variantSkus || [];
  
  const allProductsByBrand = (products || [])
    .filter(p => {
      if (!p || p.id === product.id) return false;
      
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
  const relatedProductsByBrand = allProductsByBrand;
  
  const relatedProducts = (products || [])
    .filter(p => p && p.category === product.category && p.id !== product.id && p.brandName !== product.brandName)
    .slice(0, 4);

  // Get current product
  const currentProduct = product;

  // Calculate price per unit with safety checks
  const activeProduct = currentProduct || product;
  const activeUnit = activeProduct?.unit || product?.unit || '1kg';
  const unitWeight = parseFloat(String(activeUnit).replace(/[^0-9.]/g, '') || '1');
  const activePrice = (activeProduct?.price ?? product?.price ?? 0);
  const pricePerUnit = unitWeight > 0 && activePrice ? activePrice / unitWeight : activePrice || 0;
  const unitText = activeProduct?.unit || product?.unit || 'piece';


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

  const handleIncreaseQuantity = () => {
    setQuantity(quantity + 1);
  };

  const handleDecreaseQuantity = () => {
    setQuantity(Math.max(1, quantity - 1));
  };

  return (
    <div className="min-h-screen bg-background">
      {product && <SEOHead product={product} />}
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 overflow-x-hidden">
          <div className="container px-4 py-8 max-w-7xl">
            {/* Breadcrumb */}
            {product.category && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
                <Link to="/" className="hover:text-foreground">Home</Link>
                <ChevronRight className="h-4 w-4" />
                <Link 
                  to={`/category/${encodeURIComponent(product.category)}`} 
                  className="hover:text-foreground"
                >
                  {product.category}
                </Link>
                {product.subCategory && (
                  <>
                    <ChevronRight className="h-4 w-4" />
                    <Link 
                      to={`/category/${encodeURIComponent(product.category)}/${encodeURIComponent(product.subCategory)}`} 
                      className="hover:text-foreground"
                    >
                      {product.subCategory}
                    </Link>
                  </>
                )}
              </div>
            )}

            {/* Product Details - Modern Layout */}
            <div className="grid lg:grid-cols-2 gap-12 mb-12">
              {/* Left Side - Product Image */}
              <div className="space-y-4">
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-white border border-gray-200 shadow-sm">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain p-8"
                    loading="eager"
                    decoding="async"
                  />
                  {product.discount && (
                    <Badge className="absolute top-4 left-4 bg-orange-500 text-white text-sm px-3 py-1">
                      {product.discount}% OFF
                    </Badge>
                  )}
                </div>
              </div>

              {/* Right Side - Product Info */}
              <div className="space-y-6">
                {/* Product Title */}
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold mb-2 text-gray-900">
                    {product.name}
                  </h1>
                  {product.perKgPrice && (
                    <p className="text-lg text-muted-foreground">
                      {formatEuro(product.perKgPrice)}/kg
                    </p>
                  )}
                </div>

                {/* Price Section - Highlighted */}
                <div className="bg-orange-50 dark:bg-orange-950/20 border-2 border-orange-200 dark:border-orange-800 rounded-2xl p-6 space-y-4">
                  <div>
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-4xl md:text-5xl font-bold text-gray-900">
                        {formatEuro(activePrice)}
                      </span>
                    </div>
                    <div className="text-lg text-gray-600 font-medium">
                      {formatEuro(pricePerUnit)} / {unitText.includes('kg') || unitText.includes('KG') ? 'kg' : unitText.includes('g') || unitText.includes('G') ? 'g' : unitText.includes('L') || unitText.includes('l') ? 'L' : 'unit'}
                    </div>
                    {product.originalPrice && (
                      <div className="mt-2">
                        <span className="text-xl text-muted-foreground line-through mr-2">
                          {formatEuro(product.originalPrice)}
                        </span>
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          Save {formatEuro(product.originalPrice - activePrice)}
                        </Badge>
                      </div>
                    )}
                  </div>
                  
                  <div className="text-sm text-gray-600">
                    incl. Tax. excl. <a href="#shipping" className="text-green-600 hover:underline">Shipping costs</a>
                  </div>

                  {/* Size Selector - All Products with Same Base Name */}
                  {allProductsByBrand.length > 0 && (
                    <div className="pt-4 border-t border-orange-200 dark:border-orange-800">
                      <h3 className="text-sm font-semibold text-gray-700 mb-3">CURRENTLY OTHER AVAILABLE SIZES</h3>
                      <div className="grid grid-cols-3 gap-3">
                        {/* All products including current - highlight selected */}
                        {allProductsWithCurrent.map((sizeProduct) => {
                          const sizeUnit = String(sizeProduct.unit || 'kg');
                          const sizeWeight = parseFloat(sizeUnit.replace(/[^0-9.]/g, '') || '1');
                          const sizePrice = sizeProduct.price || 0;
                          const sizePricePerKg = sizeWeight > 0 && sizePrice ? sizePrice / sizeWeight : sizePrice;
                          const isSelected = sizeProduct.id === product.id;
                          
                          return (
                            <button
                              key={sizeProduct.id}
                              onClick={() => navigate(`/product/${sizeProduct.id}`)}
                              className={cn(
                                "p-3 rounded-lg text-left",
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
                </div>

                {/* Quantity Selector & Add to Cart */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 border-2 border-gray-200 rounded-lg">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-12 w-12"
                      onClick={handleDecreaseQuantity}
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-5 w-5" />
                    </Button>
                    <span className="w-16 text-center font-semibold text-lg">
                      {quantity}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-12 w-12"
                      onClick={handleIncreaseQuantity}
                    >
                      <Plus className="h-5 w-5" />
                    </Button>
                  </div>
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white h-12 text-lg font-semibold"
                    onClick={handleAddToCart}
                    disabled={!product.inStock}
                  >
                    ADD TO CART
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-12 w-12"
                    onClick={handleToggleWishlist}
                  >
                    <Heart
                      className={cn(
                        "h-6 w-6",
                        isInWishlist && "fill-red-500 text-red-500"
                      )}
                    />
                  </Button>
                </div>

                {/* Stock Status & Delivery */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <span className="font-semibold text-green-600">IN STOCK</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    <Truck className="inline h-4 w-4 mr-2" />
                    Delivery in 3-4 business days / Express 1 day
                  </div>
                </div>

                {/* Payment Methods */}
                <div className="pt-4 border-t">
                  <div className="text-sm font-semibold text-gray-700 mb-3">Payment Methods:</div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {['PayPal', 'Visa', 'Mastercard', 'Google Pay', 'Amex', 'Apple Pay', 'Sofort'].map((method) => (
                      <div key={method} className="px-3 py-1.5 bg-gray-100 rounded text-xs font-medium text-gray-700">
                        {method}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipping Info */}
                <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-green-600" />
                    <span className="font-semibold text-green-700">Free Shipping</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">39€+ in Germany</p>
                </div>
              </div>
            </div>

            {/* Product Details Tabs */}
            <Tabs defaultValue="description" className="mb-12">
              <TabsList className="grid w-full max-w-md grid-cols-2">
                <TabsTrigger value="description">Description</TabsTrigger>
                <TabsTrigger value="nutrition">Nutrition Info</TabsTrigger>
              </TabsList>
              <TabsContent value="description" className="mt-6">
                <div className="prose max-w-none">
                  <p className={cn(
                    "text-gray-700 leading-relaxed",
                    !isDescriptionExpanded && "line-clamp-2"
                  )}>
                    {product.description || `${product.name} is carefully sourced from trusted suppliers to ensure the highest quality and freshness. Perfect for your daily needs.`}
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
              <TabsContent value="nutrition" className="mt-6">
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
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-8">
                            <p className="text-gray-700 leading-relaxed">{nutritionData}</p>
                          </div>
                        );
                      }
                    }
                    
                    // If it has a description field (from Excel text format)
                    if (nutritionData.description) {
                      return (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8">
                          <p className="text-gray-700 leading-relaxed">{nutritionData.description}</p>
                        </div>
                      );
                    }
                    
                    // Display as structured data (calories, protein, carbs, fat)
                    const nutritionFields = [
                      { key: 'calories', label: 'Calories', unit: '' },
                      { key: 'protein', label: 'Protein', unit: 'g' },
                      { key: 'carbs', label: 'Carbs', unit: 'g' },
                      { key: 'fat', label: 'Fat', unit: 'g' }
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
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {Object.entries(nutritionData).map(([key, value]: [string, any]) => (
                            <div key={key} className="border-2 border-gray-200 rounded-xl p-6 text-center bg-white">
                              <div className="text-3xl font-bold text-green-600 mb-2">
                                {value}
                              </div>
                              <div className="text-sm font-medium text-gray-600 capitalize">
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
                          <div key={field.key} className="border-2 border-gray-200 rounded-xl p-6 text-center bg-white">
                            <div className="text-3xl font-bold text-green-600 mb-2">
                              {nutritionData[field.key] || 'N/A'}{field.unit}
                            </div>
                            <div className="text-sm font-medium text-gray-600">{field.label}</div>
                          </div>
                        ))}
                      </div>
                    );
                  })()
                ) : (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                    <p className="text-gray-600">
                      Nutrition information not available for this product.
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold mb-6">Related Products</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {relatedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>
      </div>

      <CartSidebar />
      <FloatingCartSummary />
    </div>
  );
};

export default ProductDetail;
