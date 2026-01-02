import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { CategoryData, SubcategoryData } from './useCategory';

export interface SubcategoryWithCategory {
  category: CategoryData;
  subcategory: SubcategoryData;
}

// Fetch category and subcategory efficiently
const fetchSubcategoryData = async (
  categoryName: string,
  subCategoryName: string
): Promise<SubcategoryWithCategory | null> => {
  // Fetch category and subcategory - we can optimize by fetching category first
  // then using its ID to fetch subcategory, but for simplicity and to use joins,
  // let's fetch subcategory with category join
  const { data: categoryData, error: categoryError } = await supabase
    .from('categories')
    .select('*')
    .eq('name', categoryName)
    .single();

  if (categoryError || !categoryData) {
    return null;
  }

  // Now fetch subcategory using the category ID
  const { data: subcategoryData, error: subcategoryError } = await supabase
    .from('subcategories')
    .select('*')
    .eq('category_id', categoryData.id)
    .eq('name', subCategoryName)
    .single();

  if (subcategoryError || !subcategoryData) {
    return null;
  }

  return {
    category: categoryData,
    subcategory: subcategoryData,
  };
};

export const useSubcategory = (
  categoryName: string | undefined,
  subCategoryName: string | undefined
) => {
  return useQuery({
    queryKey: ['subcategory', categoryName, subCategoryName],
    queryFn: () => fetchSubcategoryData(categoryName!, subCategoryName!),
    enabled: !!categoryName && !!subCategoryName,
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes
  });
};

// Prefetch subcategory data (for hover prefetching)
export const usePrefetchSubcategory = () => {
  const queryClient = useQueryClient();

  return (categoryName: string, subCategoryName: string) => {
    queryClient.prefetchQuery({
      queryKey: ['subcategory', categoryName, subCategoryName],
      queryFn: () => fetchSubcategoryData(categoryName, subCategoryName),
      staleTime: 5 * 60 * 1000,
    });
  };
};

