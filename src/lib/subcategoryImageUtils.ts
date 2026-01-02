/**
 * Utility functions for automatic subcategory image generation
 */

import { supabase } from './supabase';

/**
 * Checks if a subcategory needs an image generated
 * Returns true if subcategory exists and has no image
 */
export const shouldGenerateSubcategoryImage = async (
  subcategoryId: string | null | undefined
): Promise<boolean> => {
  if (!subcategoryId) return false;

  try {
    const { data: subcategory, error } = await supabase
      .from('subcategories')
      .select('image')
      .eq('id', subcategoryId)
      .single();

    if (error) {
      console.error('Error checking subcategory image:', error);
      return false;
    }

    // Return true if subcategory exists and has no image
    return !subcategory?.image || subcategory.image.trim() === '';
  } catch (error) {
    console.error('Error in shouldGenerateSubcategoryImage:', error);
    return false;
  }
};

/**
 * Generates a subcategory image from a product image
 * Only runs if subcategory has no existing image
 */
export const generateSubcategoryImage = async (
  productImageUrl: string,
  subcategoryId: string | null | undefined,
  subcategoryName?: string
): Promise<string | null> => {
  // Validate inputs
  if (!productImageUrl || !subcategoryId) {
    return null;
  }

  // Skip placeholder images
  if (productImageUrl.includes('via.placeholder.com')) {
    return null;
  }

  // Check if subcategory already has an image
  const shouldGenerate = await shouldGenerateSubcategoryImage(subcategoryId);
  if (!shouldGenerate) {
    console.log(`Subcategory ${subcategoryId} already has an image, skipping generation`);
    return null;
  }

  try {
    // Call edge function to process and upload image
    const { data, error } = await supabase.functions.invoke('process-subcategory-image', {
      body: {
        imageUrl: productImageUrl,
        subcategoryId: subcategoryId,
        subcategoryName: subcategoryName,
      },
    });

    if (error) {
      console.error('Error generating subcategory image:', error);
      return null;
    }

    if (data?.success && data?.url) {
      // Update subcategory with the new image URL
      const { error: updateError } = await supabase
        .from('subcategories')
        .update({ image: data.url })
        .eq('id', subcategoryId);

      if (updateError) {
        console.error('Error updating subcategory image URL:', updateError);
        return null;
      }

      console.log(`Subcategory image generated successfully: ${data.url}`);
      return data.url;
    }

    return null;
  } catch (error) {
    console.error('Error in generateSubcategoryImage:', error);
    return null;
  }
};







