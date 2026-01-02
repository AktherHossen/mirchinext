// Icon mapping for categories (fallback if not in database)
export const categoryIcons: Record<string, string> = {
  'Rice': '🍚',
  'Flour & Atta': '🌾',
  'Lentils / Daal': '🥣',
  'Oil & Ghee': '🛢',
  'Spices & Masala': '🌶',
  'Tea & Beverages': '🥤',
  'Snacks': '🍿',
  'Bakery': '🥐',
  'Meat & Seafood': '🍗',
  'Fruits & Vegetables': '🥬',
  'Dairy & Eggs': '🥛',
};

// Helper function to get category icon with fallback
export const getCategoryIcon = (categoryName: string, iconFromDb?: string): string => {
  return iconFromDb || categoryIcons[categoryName] || '📦';
};



