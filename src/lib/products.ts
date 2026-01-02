import { Product } from './store';

// Demo products removed - products are now fetched from Supabase
// Use useProducts() hook or fetch directly from Supabase
export const products: Product[] = [];

// Categories can remain static for navigation
export const categories = [
  {
    name: 'Rice',
    icon: '🍚',
    subCategories: ['Basmati Rice', 'Sona Masoori', 'Brown Rice', 'Jasmine Rice'],
  },
  {
    name: 'Flour & Atta',
    icon: '🌾',
    subCategories: ['Wheat Flour', 'All Purpose Flour', 'Besan', 'Rice Flour'],
  },
  {
    name: 'Lentils / Daal',
    icon: '🥣',
    subCategories: ['Toor Dal', 'Moong Dal', 'Masoor Dal', 'Chana Dal'],
  },
  {
    name: 'Oil & Ghee',
    icon: '🛢',
    subCategories: ['Cooking Oils', 'Mustard Oil', 'Ghee', 'Coconut Oil'],
  },
  {
    name: 'Spices & Masala',
    icon: '🌶',
    subCategories: ['Spice Powder', 'Whole Spices', 'Spice Mix', 'Meat & Fish Masala'],
  },
  {
    name: 'Tea & Beverages',
    icon: '🥤',
    subCategories: ['Soft Drinks', 'Juices', 'Tea & Coffee'],
  },
  {
    name: 'Snacks',
    icon: '🍿',
    subCategories: ['Chips', 'Cookies', 'Namkeen', 'Chocolates'],
  },
  {
    name: 'Bakery',
    icon: '🥐',
    subCategories: ['Bread', 'Cakes & Pastries', 'Cookies & Biscuits'],
  },
  {
    name: 'Meat & Seafood',
    icon: '🍗',
    subCategories: ['Chicken', 'Mutton', 'Fish & Seafood'],
  },
  {
    name: 'Fruits & Vegetables',
    icon: '🥬',
    subCategories: ['Fresh Fruits', 'Fresh Vegetables', 'Herbs & Seasoning', 'Exotic Fruits'],
  },
  {
    name: 'Dairy & Eggs',
    icon: '🥛',
    subCategories: ['Milk & Cream', 'Cheese', 'Yogurt', 'Eggs'],
  },
];
