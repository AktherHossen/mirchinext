import { CartItem } from './store';

const GUEST_CART_KEY = 'grocery-store-guest-cart';
const GUEST_WISHLIST_KEY = 'grocery-store-guest-wishlist';

/**
 * Get guest cart from localStorage
 */
export const getGuestCart = (): CartItem[] => {
  try {
    const stored = localStorage.getItem(GUEST_CART_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('Error reading guest cart from localStorage:', error);
    return [];
  }
};

/**
 * Save guest cart to localStorage
 */
export const saveGuestCart = (cart: CartItem[]): void => {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error('Error saving guest cart to localStorage:', error);
  }
};

/**
 * Clear guest cart from localStorage
 */
export const clearGuestCart = (): void => {
  try {
    localStorage.removeItem(GUEST_CART_KEY);
  } catch (error) {
    console.error('Error clearing guest cart from localStorage:', error);
  }
};

/**
 * Get guest wishlist from localStorage
 */
export const getGuestWishlist = (): string[] => {
  try {
    const stored = localStorage.getItem(GUEST_WISHLIST_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('Error reading guest wishlist from localStorage:', error);
    return [];
  }
};

/**
 * Save guest wishlist to localStorage
 */
export const saveGuestWishlist = (wishlist: string[]): void => {
  try {
    localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(wishlist));
  } catch (error) {
    console.error('Error saving guest wishlist to localStorage:', error);
  }
};

/**
 * Clear guest wishlist from localStorage
 */
export const clearGuestWishlist = (): void => {
  try {
    localStorage.removeItem(GUEST_WISHLIST_KEY);
  } catch (error) {
    console.error('Error clearing guest wishlist from localStorage:', error);
  }
};



















