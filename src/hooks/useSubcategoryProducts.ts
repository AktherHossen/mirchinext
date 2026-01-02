import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Product } from '@/lib/store';
import { validateImageUrl } from '@/lib/imageUtils';

// Fetch products for a specific category and subcategory
const fetchSubcategoryProducts = async (
  categoryName: string,
  subCategoryName: string
): Promise<Product[]> => {
  // First, get the category and subcategory IDs
  const { data: categoryData, error: categoryError } = await supabase
    .from('categories')
    .select('id')
    .eq('name', categoryName)
    .single();

  if (categoryError || !categoryData) {
    return [];
  }

  const { data: subcategoryData, error: subcategoryError } = await supabase
    .from('subcategories')
    .select('id')
    .eq('category_id', categoryData.id)
    .eq('name', subCategoryName)
    .single();

  if (subcategoryError || !subcategoryData) {
    return [];
  }

  // Fetch products by category_id and subcategory_id
  const { data: productsData, error: productsError } = await supabase
    .from('products')
    .select('*')
    .eq('category_id', categoryData.id)
    .eq('subcategory_id', subcategoryData.id)
    .eq('status', 'active')
    .order('name', { ascending: true });

  if (productsError) {
    console.error('Error fetching subcategory products:', productsError);
    return [];
  }

  // Transform Supabase data to match Product interface
  const transformedProducts: Product[] = (productsData || []).map((item: any) => {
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
      category: item.category || categoryName,
      subCategory: item.sub_category || subCategoryName,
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
      bestSeller: item.best_seller === true, // Map best_seller column
      isOffer: item.is_offer === true, // Map is_offer column
      compareAtPrice: item.compare_at_price ? parseFloat(item.compare_at_price) : undefined, // Map compare_at_price
      discountValue: item.discount_value || undefined, // Map discount_value
    };
  });

  return transformedProducts;
};

export const useSubcategoryProducts = (
  categoryName: string | undefined,
  subCategoryName: string | undefined
) => {
  return useQuery({
    queryKey: ['subcategory-products', categoryName, subCategoryName],
    queryFn: () => fetchSubcategoryProducts(categoryName!, subCategoryName!),
    enabled: !!categoryName && !!subCategoryName,
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes
  });
};
