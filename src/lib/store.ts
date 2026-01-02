import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
  sku: string;
  unit: string;
  quantity: number;
  inStock: boolean;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  subCategory: string;
  rating: number;
  reviews: number;
  description: string;
  unit: string;
  perKgPrice?: number; // Price per kg (from Excel or calculated)
  inStock: boolean;
  discount?: number;
  tags?: string[];
  nutritionInfo?: any;
  sku?: string;
  skuType?: 'Parent' | 'Child' | 'Standalone';
  parentId?: string;
  parentSku?: string;
  variants?: ProductVariant[]; // Child products for parent products
  brandName?: string;
  variantSkus?: string[]; // SKU codes of variant products from Excel
  bestSeller?: boolean; // Indicates if the product is a best seller
  isOffer?: boolean; // Indicates if the product is on offer
  compareAtPrice?: number; // Original price to show with strikethrough (compare at price)
  discountValue?: number; // Discount percentage or amount to display in badge
}

export interface CartItem extends Product {
  quantity: number;
  selectedWeight?: string;
}

interface StoreState {
  cart: CartItem[];
  wishlist: string[];
  isCartOpen: boolean;
  isSidebarOpen: boolean;
  selectedProductId: string | null;
  isProductModalOpen: boolean;
  
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  
  toggleWishlist: (productId: string) => void;
  
  setCartOpen: (open: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  openProductModal: (productId: string) => void;
  closeProductModal: () => void;
  
  getCartTotal: () => number;
  getCartCount: () => number;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      isCartOpen: false,
      isSidebarOpen: false,
      selectedProductId: null,
      isProductModalOpen: false,
      
      addToCart: (product, quantity = 1) => {
        set((state) => {
          const existingItem = state.cart.find(item => item.id === product.id);
          
          if (existingItem) {
            return {
              cart: state.cart.map(item =>
                item.id === product.id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }
          
          return {
            cart: [...state.cart, { ...product, quantity }],
          };
        });
      },
      
      removeFromCart: (productId) => {
        set((state) => ({
          cart: state.cart.filter(item => item.id !== productId),
        }));
      },
      
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(productId);
          return;
        }
        
        set((state) => ({
          cart: state.cart.map(item =>
            item.id === productId ? { ...item, quantity } : item
          ),
        }));
      },
      
      clearCart: () => set({ cart: [] }),
      
      toggleWishlist: (productId) => {
        set((state) => {
          const isInWishlist = state.wishlist.includes(productId);
          return {
            wishlist: isInWishlist
              ? state.wishlist.filter(id => id !== productId)
              : [...state.wishlist, productId],
          };
        });
      },
      
      setCartOpen: (open) => set({ isCartOpen: open }),
      setSidebarOpen: (open) => set({ isSidebarOpen: open }),
      openProductModal: (productId) => set({ selectedProductId: productId, isProductModalOpen: true }),
      closeProductModal: () => set({ selectedProductId: null, isProductModalOpen: false }),
      
      getCartTotal: () => {
        return get().cart.reduce((total, item) => total + item.price * item.quantity, 0);
      },
      
      getCartCount: () => {
        return get().cart.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    {
      name: 'grocery-store',
      // Only persist UI state, not cart/wishlist (they are handled separately for guest vs logged-in users)
      partialize: (state) => ({
        isCartOpen: state.isCartOpen,
        isSidebarOpen: state.isSidebarOpen,
        selectedProductId: state.selectedProductId,
        isProductModalOpen: state.isProductModalOpen,
      }),
    }
  )
);
