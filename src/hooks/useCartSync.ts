import { useEffect, useRef } from 'react';
import { useAuth } from './useAuth';
import { useStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { getGuestCart, saveGuestCart, clearGuestCart } from '@/lib/guestStorage';

/**
 * Hook to sync cart between localStorage (guest) and database (logged in)
 */
export const useCartSync = () => {
  const { user, loading: authLoading } = useAuth();
  const { cart } = useStore();
  const hasLoadedRef = useRef(false);
  const isSyncingRef = useRef(false);

  // Load cart on page load: from database if logged in, from localStorage if guest
  useEffect(() => {
    if (authLoading || hasLoadedRef.current) return;

    const loadCart = async () => {
      if (user) {
        // User is logged in - load from database
        try {
          if (!supabase) {
            console.warn('Supabase not configured, skipping cart load');
            return;
          }

          const { data: dbCart, error: fetchError } = await supabase
            .from('cart_items')
            .select('*, product:products(*)')
            .eq('user_id', user.id);

          if (fetchError) {
            console.error('Error fetching cart from database:', fetchError);
            return;
          }

          const store = useStore.getState();
          store.clearCart();

          if (dbCart && dbCart.length > 0) {
            dbCart.forEach(item => {
              if (item.product) {
                store.addToCart({
                  ...item.product,
                  quantity: item.quantity,
                  selectedWeight: item.selected_weight,
                }, item.quantity);
              }
            });
          }

          hasLoadedRef.current = true;
        } catch (error) {
          console.error('Error loading cart from database:', error);
        }
      } else {
        // Guest user - load from localStorage
        const guestCart = getGuestCart();
        const store = useStore.getState();
        store.clearCart();
        
        if (guestCart && guestCart.length > 0) {
          guestCart.forEach(item => {
            store.addToCart(item, item.quantity);
          });
        }
        
        hasLoadedRef.current = true;
      }
    };

    loadCart();
  }, [user, authLoading]);

  // Merge guest cart with database when user logs in
  useEffect(() => {
    if (!user || !hasLoadedRef.current || isSyncingRef.current) return;

    isSyncingRef.current = true;

    const mergeGuestCart = async () => {
      try {
        if (!supabase) {
          console.warn('Supabase not configured, skipping cart merge');
          isSyncingRef.current = false;
          return;
        }

        // Get guest cart from localStorage
        const guestCart = getGuestCart();
        
        // Get cart from database
        const { data: dbCart, error: fetchError } = await supabase
          .from('cart_items')
          .select('*, product:products(*)')
          .eq('user_id', user.id);

        if (fetchError) {
          console.error('Error fetching cart for merge:', fetchError);
          isSyncingRef.current = false;
          return;
        }

        const dbCartItems = dbCart || [];

        // Merge carts: combine quantities for same products
        const mergedCart = new Map();

        // Add database items first
        dbCartItems.forEach(item => {
          if (item.product) {
            mergedCart.set(item.product.id, {
              ...item.product,
              quantity: item.quantity,
              selectedWeight: item.selected_weight,
            });
          }
        });

        // Merge guest items (add quantities if product exists)
        guestCart.forEach(item => {
          const existing = mergedCart.get(item.id);
          if (existing) {
            mergedCart.set(item.id, {
              ...existing,
              quantity: existing.quantity + item.quantity,
            });
          } else {
            mergedCart.set(item.id, item);
          }
        });

        // Clear and rebuild cart
        const store = useStore.getState();
        store.clearCart();
        mergedCart.forEach(item => {
          store.addToCart(item, item.quantity);
        });

        // Sync merged cart to database
        const itemsToSync = Array.from(mergedCart.values());
        
        // Delete all existing cart items for this user
          await supabase
            .from('cart_items')
          .delete()
          .eq('user_id', user.id);

        // Insert merged cart items
        if (itemsToSync.length > 0) {
          const itemsToInsert = itemsToSync.map(item => ({
              user_id: user.id,
              product_id: item.id,
              quantity: item.quantity,
              selected_weight: item.selectedWeight || null,
          }));

          const { error: insertError } = await supabase
            .from('cart_items')
            .insert(itemsToInsert);

          if (insertError) {
            console.error('Error inserting merged cart items:', insertError);
        }
        }

        // Clear guest cart from localStorage after successful merge
        clearGuestCart();
        isSyncingRef.current = false;
      } catch (error) {
        console.error('Error merging guest cart:', error);
        isSyncingRef.current = false;
      }
    };

    mergeGuestCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Reset flags when user logs out
  useEffect(() => {
    if (!user) {
      hasLoadedRef.current = false;
      isSyncingRef.current = false;
      
      // Load guest cart from localStorage when user logs out
      const guestCart = getGuestCart();
      const store = useStore.getState();
      store.clearCart();
      
      if (guestCart && guestCart.length > 0) {
        guestCart.forEach(item => {
          store.addToCart(item, item.quantity);
        });
      }
    }
  }, [user]);

  // Sync cart changes to database when user is logged in
  useEffect(() => {
    if (!user || !hasLoadedRef.current || isSyncingRef.current) return;
    if (!supabase) return;

    const syncToDatabase = async () => {
      try {
        const currentCart = useStore.getState().cart || [];
        
        // Delete all existing cart items
        const { error: deleteError } = await supabase
          .from('cart_items')
          .delete()
          .eq('user_id', user.id);

        if (deleteError) {
          console.error('Error deleting cart items:', deleteError);
          return;
        }

        // Insert current cart items
        if (currentCart.length > 0) {
          const itemsToInsert = currentCart.map(item => ({
            user_id: user.id,
            product_id: item.id,
            quantity: item.quantity,
            selected_weight: item.selectedWeight || null,
          }));

          const { error: insertError } = await supabase
            .from('cart_items')
            .insert(itemsToInsert);

          if (insertError) {
            console.error('Error inserting cart items:', insertError);
          }
        }
      } catch (error) {
        console.error('Error syncing cart to database:', error);
      }
    };

    const timeoutId = setTimeout(syncToDatabase, 500);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart, user?.id]);

  // Save cart to localStorage for guest users
  useEffect(() => {
    if (user || !hasLoadedRef.current) return;
    
    saveGuestCart(cart);
  }, [cart, user]);
};

