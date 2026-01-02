import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Product } from '@/lib/store';
import { validateImageUrl } from '@/lib/imageUtils';

export interface SearchResult {
  products: Product[];
  subcategories: Array<{
    id: string;
    name: string;
    categoryId: string;
    categoryName: string;
    image?: string;
  }>;
}

const transformProduct = (item: any): Product => {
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
    isOffer: item.is_offer === true,
    compareAtPrice: item.compare_at_price ? parseFloat(item.compare_at_price) : undefined,
    discountValue: item.discount_value || undefined,
  };
};

const searchProductsAndSubcategories = async (query: string, limit?: { products?: number; subcategories?: number }): Promise<SearchResult> => {
  if (!query.trim()) {
    return { products: [], subcategories: [] };
  }

  const searchTerm = query.trim().toLowerCase();
  const productsLimit = limit?.products ?? 50;
  const subcategoriesLimit = limit?.subcategories ?? 20;

  // Search products by name
  const { data: productsData, error: productsError } = await supabase
    .from('products')
    .select('*')
    .ilike('name', `%${searchTerm}%`)
    .eq('status', 'active')
    .order('name', { ascending: true })
    .limit(productsLimit);

  if (productsError) {
    console.error('Error searching products:', productsError);
  }

  const products: Product[] = (productsData || []).map(transformProduct);

  // Search subcategories by name
  const { data: subcategoriesData, error: subcategoriesError } = await supabase
    .from('subcategories')
    .select('*')
    .ilike('name', `%${searchTerm}%`)
    .limit(subcategoriesLimit);

  if (subcategoriesError) {
    console.error('Error searching subcategories:', subcategoriesError);
  }

  // Fetch category names for the subcategories
  const subcategoriesWithCategories = await Promise.all(
    (subcategoriesData || []).map(async (sub: any) => {
      const { data: categoryData } = await supabase
        .from('categories')
        .select('name')
        .eq('id', sub.category_id)
        .single();

      return {
        id: sub.id,
        name: sub.name,
        categoryId: sub.category_id,
        categoryName: categoryData?.name || '',
        image: sub.image || undefined,
      };
    })
  );

  return { products, subcategories: subcategoriesWithCategories };
};

export const useSearch = (query: string, limit?: { products?: number; subcategories?: number }) => {
  return useQuery({
    queryKey: ['search', query, limit],
    queryFn: () => searchProductsAndSubcategories(query, limit),
    enabled: query.trim().length > 0,
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes
  });
};

