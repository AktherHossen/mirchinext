import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Product } from '@/lib/store';
import { validateImageUrl } from '@/lib/imageUtils';

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Check if Supabase is configured
      if (!isSupabaseConfigured()) {
        console.warn('Supabase not configured, returning empty products list');
        setProducts([]);
        setLoading(false);
        return;
      }
      
      const { data, error: fetchError } = await supabase
        .from('products')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      // Show all products (including what were previously child products)
      // Transform Supabase data to match Product interface
      const transformedProducts: Product[] = (data || []).map((item: any) => {
        // Calculate per kg price if not provided
        let perKgPrice = item.per_kg_price ? parseFloat(item.per_kg_price) : undefined;
        if (!perKgPrice && item.unit && item.price) {
          const unitStr = String(item.unit || '');
          const unitWeight = parseFloat(unitStr.replace(/[^0-9.]/g, '') || '1');
          const price = parseFloat(item.price) || 0;
          if (unitWeight > 0 && price > 0 && (unitStr.toLowerCase().includes('kg') || unitStr.toLowerCase().includes('g'))) {
            // Convert to kg if unit is in grams
            const weightInKg = unitStr.toLowerCase().includes('g') && !unitStr.toLowerCase().includes('kg') 
              ? unitWeight / 1000 
              : unitWeight;
            perKgPrice = weightInKg > 0 ? price / weightInKg : undefined;
          }
        }

        return {
          id: item.id,
          name: item.name,
          price: parseFloat(item.price) || 0,
          originalPrice: item.original_price ? parseFloat(item.original_price) : undefined,
          image: validateImageUrl(item.image),
          category: item.category || '',
          subCategory: item.sub_category || '',
          rating: item.rating ? parseFloat(item.rating) : 0,
          reviews: item.reviews || 0,
          description: item.description || '',
          unit: item.unit || 'piece',
          perKgPrice: perKgPrice,
          inStock: item.in_stock !== false,
          discount: item.discount || undefined,
          tags: item.tags || [],
          nutritionInfo: item.nutrition_info || undefined,
          quantity: item.quantity || 0,
          sku: item.sku,
          skuType: item.sku_type,
          parentId: item.parent_id,
          parentSku: item.parent_sku,
          brandName: item.brand_name,
          variantSkus: item.variant_skus || [], // Store variant SKUs
          bestSeller: item.best_seller === true, // Map best_seller column
          isOffer: item.is_offer === true, // Map is_offer column
          compareAtPrice: item.compare_at_price ? parseFloat(item.compare_at_price) : undefined, // Map compare_at_price
          discountValue: item.discount_value || undefined, // Map discount_value
        };
      });

      setProducts(transformedProducts);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch products'));
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  return { products, loading, error, refetch: fetchProducts };
};

export const useProduct = (id: string) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Check if Supabase is configured
      if (!isSupabaseConfigured()) {
        console.warn('Supabase not configured, product not found');
        setProduct(null);
        setLoading(false);
        return;
      }
      
      const { data, error: fetchError } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      if (data) {
        // Fetch related products by brand name (same brand, different sizes)
        let variants: any[] = [];
        if (data.brand_name) {
          const { data: relatedData } = await supabase
            .from('products')
            .select('id, name, price, sku, unit, quantity, in_stock')
            .eq('brand_name', data.brand_name)
            .neq('id', data.id)
            .eq('status', 'active')
            .order('unit', { ascending: true });
          
          variants = (relatedData || []).map((v: any) => ({
            id: v.id,
            name: v.name,
            price: parseFloat(v.price) || 0,
            sku: v.sku,
            unit: v.unit || 'piece',
            quantity: v.quantity || 0,
            inStock: v.in_stock !== false,
          }));
        }

        // Calculate per kg price if not provided
        let perKgPrice = data.per_kg_price ? parseFloat(data.per_kg_price) : undefined;
        if (!perKgPrice && data.unit && data.price) {
          const unitStr = String(data.unit || '');
          const unitWeight = parseFloat(unitStr.replace(/[^0-9.]/g, '') || '1');
          const price = parseFloat(data.price) || 0;
          if (unitWeight > 0 && price > 0 && (unitStr.toLowerCase().includes('kg') || unitStr.toLowerCase().includes('g'))) {
            // Convert to kg if unit is in grams
            const weightInKg = unitStr.toLowerCase().includes('g') && !unitStr.toLowerCase().includes('kg') 
              ? unitWeight / 1000 
              : unitWeight;
            perKgPrice = weightInKg > 0 ? price / weightInKg : undefined;
          }
        }

        // Transform Supabase data to match Product interface
        const transformedProduct: Product = {
          id: data.id,
          name: data.name,
          price: parseFloat(data.price) || 0,
          originalPrice: data.original_price ? parseFloat(data.original_price) : undefined,
          image: validateImageUrl(data.image),
          category: data.category || '',
          subCategory: data.sub_category || '',
          rating: data.rating ? parseFloat(data.rating) : 0,
          reviews: data.reviews || 0,
          description: data.description || '',
          unit: data.unit || 'piece',
          perKgPrice: perKgPrice,
          inStock: data.in_stock !== false,
          discount: data.discount || undefined,
          tags: data.tags || [],
          nutritionInfo: data.nutrition_info || undefined,
          quantity: data.quantity || 0,
          sku: data.sku,
          skuType: data.sku_type,
          parentId: data.parent_id,
          parentSku: data.parent_sku,
          brandName: data.brand_name,
          variants: variants.length > 0 ? variants : undefined,
          variantSkus: data.variant_skus || [], // Store variant SKUs from Excel
          bestSeller: data.best_seller === true, // Map best_seller column
          isOffer: data.is_offer === true, // Map is_offer column
          compareAtPrice: data.compare_at_price ? parseFloat(data.compare_at_price) : undefined, // Map compare_at_price
          discountValue: data.discount_value || undefined, // Map discount_value
        };

        setProduct(transformedProduct);
      } else {
        setProduct(null);
      }
    } catch (err) {
      console.error('Error fetching product:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch product'));
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  return { product, loading, error, refetch: fetchProduct };
};

/**
 * Hook to fetch only best seller products from the database
 * Strictly queries WHERE best_seller = TRUE and orders by updated_at DESC
 * No client-side filtering or fallbacks
 */
export const useBestSellers = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchBestSellers();
  }, []);

  const fetchBestSellers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Check if Supabase is configured
      if (!isSupabaseConfigured()) {
        console.warn('Supabase not configured, returning empty best sellers list');
        setProducts([]);
        setLoading(false);
        return;
      }
      
      // Strict query: ONLY products where best_seller = TRUE
      // Ordered by updated_at DESC as per requirements
      const { data, error: fetchError } = await supabase
        .from('products')
        .select('*')
        .eq('status', 'active')
        .eq('best_seller', true) // Strict filter: only TRUE values
        .order('updated_at', { ascending: false });

      if (fetchError) throw fetchError;

      // Transform Supabase data to match Product interface
      const transformedProducts: Product[] = (data || []).map((item: any) => {
        // Calculate per kg price if not provided
        let perKgPrice = item.per_kg_price ? parseFloat(item.per_kg_price) : undefined;
        if (!perKgPrice && item.unit && item.price) {
          const unitStr = String(item.unit || '');
          const unitWeight = parseFloat(unitStr.replace(/[^0-9.]/g, '') || '1');
          const price = parseFloat(item.price) || 0;
          if (unitWeight > 0 && price > 0 && (unitStr.toLowerCase().includes('kg') || unitStr.toLowerCase().includes('g'))) {
            // Convert to kg if unit is in grams
            const weightInKg = unitStr.toLowerCase().includes('g') && !unitStr.toLowerCase().includes('kg') 
              ? unitWeight / 1000 
              : unitWeight;
            perKgPrice = weightInKg > 0 ? price / weightInKg : undefined;
          }
        }

        return {
          id: item.id,
          name: item.name,
          price: parseFloat(item.price) || 0,
          originalPrice: item.original_price ? parseFloat(item.original_price) : undefined,
          image: validateImageUrl(item.image),
          category: item.category || '',
          subCategory: item.sub_category || '',
          rating: item.rating ? parseFloat(item.rating) : 0,
          reviews: item.reviews || 0,
          description: item.description || '',
          unit: item.unit || 'piece',
          perKgPrice: perKgPrice,
          inStock: item.in_stock !== false,
          discount: item.discount || undefined,
          tags: item.tags || [],
          nutritionInfo: item.nutrition_info || undefined,
          quantity: item.quantity || 0,
          sku: item.sku,
          skuType: item.sku_type,
          parentId: item.parent_id,
          parentSku: item.parent_sku,
          brandName: item.brand_name,
          variantSkus: item.variant_skus || [],
          bestSeller: true, // Always true since we filtered for it
          isOffer: item.is_offer === true,
          compareAtPrice: item.compare_at_price ? parseFloat(item.compare_at_price) : undefined,
          discountValue: item.discount_value || undefined,
        };
      });

      setProducts(transformedProducts);
    } catch (err) {
      console.error('Error fetching best sellers:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch best sellers'));
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  return { products, loading, error, refetch: fetchBestSellers };
};

/**
 * Hook to fetch only offer products from the database
 * Strictly queries WHERE is_offer = TRUE and orders by updated_at DESC
 * No client-side filtering or fallbacks
 */
export const useOffers = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Check if Supabase is configured
      if (!isSupabaseConfigured()) {
        console.warn('Supabase not configured, returning empty offers list');
        setProducts([]);
        setLoading(false);
        return;
      }
      
      // Strict query: ONLY products where is_offer = TRUE
      // Ordered by updated_at DESC
      const { data, error: fetchError } = await supabase
        .from('products')
        .select('*')
        .eq('status', 'active')
        .eq('is_offer', true) // Strict filter: only TRUE values
        .order('updated_at', { ascending: false });

      if (fetchError) throw fetchError;

      // Transform Supabase data to match Product interface
      const transformedProducts: Product[] = (data || []).map((item: any) => {
        // Calculate per kg price if not provided
        let perKgPrice = item.per_kg_price ? parseFloat(item.per_kg_price) : undefined;
        if (!perKgPrice && item.unit && item.price) {
          const unitStr = String(item.unit || '');
          const unitWeight = parseFloat(unitStr.replace(/[^0-9.]/g, '') || '1');
          const price = parseFloat(item.price) || 0;
          if (unitWeight > 0 && price > 0 && (unitStr.toLowerCase().includes('kg') || unitStr.toLowerCase().includes('g'))) {
            // Convert to kg if unit is in grams
            const weightInKg = unitStr.toLowerCase().includes('g') && !unitStr.toLowerCase().includes('kg') 
              ? unitWeight / 1000 
              : unitWeight;
            perKgPrice = weightInKg > 0 ? price / weightInKg : undefined;
          }
        }

        return {
          id: item.id,
          name: item.name,
          price: parseFloat(item.price) || 0,
          originalPrice: item.original_price ? parseFloat(item.original_price) : undefined,
          image: validateImageUrl(item.image),
          category: item.category || '',
          subCategory: item.sub_category || '',
          rating: item.rating ? parseFloat(item.rating) : 0,
          reviews: item.reviews || 0,
          description: item.description || '',
          unit: item.unit || 'piece',
          perKgPrice: perKgPrice,
          inStock: item.in_stock !== false,
          discount: item.discount || undefined,
          tags: item.tags || [],
          nutritionInfo: item.nutrition_info || undefined,
          quantity: item.quantity || 0,
          sku: item.sku,
          skuType: item.sku_type,
          parentId: item.parent_id,
          parentSku: item.parent_sku,
          brandName: item.brand_name,
          variantSkus: item.variant_skus || [],
          bestSeller: item.best_seller === true,
          isOffer: true, // Always true since we filtered for it
          compareAtPrice: item.compare_at_price ? parseFloat(item.compare_at_price) : undefined,
          discountValue: item.discount_value || undefined,
        };
      });

      setProducts(transformedProducts);
    } catch (err) {
      console.error('Error fetching offers:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch offers'));
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  return { products, loading, error, refetch: fetchOffers };
};
