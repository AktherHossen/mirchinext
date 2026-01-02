import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export interface SubcategoryData {
  id: string;
  name: string;
  category_id: string;
  display_order?: number;
  image?: string;
  created_at?: string;
}

export interface CategoryData {
  id: string;
  name: string;
  icon?: string;
  display_order?: number;
  created_at?: string;
  banner_image?: string;
  subcategories?: SubcategoryData[];
}

// Fetch a single category with its subcategories
const fetchCategoryData = async (categoryName: string): Promise<CategoryData | null> => {
  // Fetch category
  const { data: categoryData, error: categoryError } = await supabase
    .from('categories')
    .select('*')
    .eq('name', categoryName)
    .single();

  if (categoryError || !categoryData) {
    return null;
  }

  // Fetch subcategories for this category
  const { data: subcategoriesData, error: subcategoriesError } = await supabase
    .from('subcategories')
    .select('*')
    .eq('category_id', categoryData.id)
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });

  if (subcategoriesError) {
    console.error('Error fetching subcategories:', subcategoriesError);
  }

  return {
    ...categoryData,
    subcategories: subcategoriesData || [],
  };
};

// Fetch all categories with their subcategories (for sidebar)
const fetchAllCategoriesData = async (): Promise<CategoryData[]> => {
  // Fetch all categories
  const { data: categoriesData, error: categoriesError } = await supabase
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });

  if (categoriesError || !categoriesData) {
    console.error('Error fetching categories:', categoriesError);
    return [];
  }

  // Fetch all subcategories
  const { data: subcategoriesData, error: subcategoriesError } = await supabase
    .from('subcategories')
    .select('*')
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });

  if (subcategoriesError) {
    console.error('Error fetching subcategories:', subcategoriesError);
  }

  // Group subcategories by category_id
  const subcategoriesByCategory = new Map<string, SubcategoryData[]>();
  (subcategoriesData || []).forEach((sub) => {
    const categoryId = sub.category_id;
    if (!subcategoriesByCategory.has(categoryId)) {
      subcategoriesByCategory.set(categoryId, []);
    }
    subcategoriesByCategory.get(categoryId)!.push(sub);
  });

  // Combine categories with their subcategories
  return categoriesData.map((category) => ({
    ...category,
    subcategories: subcategoriesByCategory.get(category.id) || [],
  }));
};

export const useCategory = (categoryName: string | undefined) => {
  return useQuery({
    queryKey: ['category', categoryName],
    queryFn: () => fetchCategoryData(categoryName!),
    enabled: !!categoryName,
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes
  });
};

export const useAllCategories = () => {
  return useQuery({
    queryKey: ['all-categories'],
    queryFn: fetchAllCategoriesData,
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes
  });
};

// Fetch subcategories for a specific category (for admin panel)
const fetchCategorySubcategories = async (categoryId: string): Promise<SubcategoryData[]> => {
  const { data: subcategoriesData, error: subcategoriesError } = await supabase
    .from('subcategories')
    .select('*')
    .eq('category_id', categoryId)
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });

  if (subcategoriesError) {
    console.error('Error fetching subcategories:', subcategoriesError);
    return [];
  }

  return subcategoriesData || [];
};

export const useCategorySubcategories = (categoryId: string | null) => {
  return useQuery({
    queryKey: ['category-subcategories', categoryId],
    queryFn: () => fetchCategorySubcategories(categoryId!),
    enabled: !!categoryId,
    staleTime: 2 * 60 * 1000, // Consider data fresh for 2 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  });
};

// Prefetch category data (for hover prefetching)
export const usePrefetchCategory = () => {
  const queryClient = useQueryClient();

  return (categoryName: string) => {
    queryClient.prefetchQuery({
      queryKey: ['category', categoryName],
      queryFn: () => fetchCategoryData(categoryName),
      staleTime: 5 * 60 * 1000,
    });
  };
};
