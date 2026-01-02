/**
 * Image utility functions for CDN URL validation and processing
 */

/**
 * Checks if an image URL is from Supabase Storage (CDN)
 */
export const isCDNUrl = (url: string | null | undefined): boolean => {
  if (!url) return false;
  return url.includes('supabase.co/storage') || 
         url.includes('supabase.co/storage/v1/object/public');
};

/**
 * Gets the CDN URL for an image, or returns the original if already a CDN URL
 */
export const getCDNUrl = (url: string | null | undefined): string => {
  if (!url) return 'https://via.placeholder.com/400';
  if (isCDNUrl(url)) return url;
  // If not a CDN URL, return placeholder (in production, you might want to process it)
  return url;
};

/**
 * Validates that an image URL should be used (CDN or placeholder)
 * Prevents hotlinking to third-party URLs
 */
export const validateImageUrl = (url: string | null | undefined): string => {
  if (!url) return 'https://via.placeholder.com/400';
  
  // Allow Supabase Storage URLs
  if (isCDNUrl(url)) return url;
  
  // Allow placeholder URLs
  if (url.includes('via.placeholder.com')) return url;
  
  // For other URLs, log a warning and return placeholder
  // In production, these should be processed through the edge function
  console.warn('Non-CDN image URL detected:', url);
  return 'https://via.placeholder.com/400';
};







