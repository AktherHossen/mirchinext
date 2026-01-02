import { useEffect, useRef } from 'react';
import { useAuth } from './useAuth';
import { useStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { getGuestWishlist, saveGuestWishlist, clearGuestWishlist } from '@/lib/guestStorage';

/**
 * Hook to sync wishlist between localStorage (guest) and database (logged in)
 */
export const useWishlistSync = () => {
  const { user, loading: authLoading } = useAuth();
  const { wishlist } = useStore();
  const hasLoadedRef = useRef(false);
  const isSyncingRef = useRef(false);

  // Load wishlist on page load: from database if logged in, from localStorage if guest
  useEffect(() => {
    if (authLoading || hasLoadedRef.current) return;

    const loadWishlist = async () => {
      if (user) {
        // User is logged in - load from database
        try {
          if (!supabase) {
            console.warn('Supabase not configured, skipping wishlist load');
            return;
          }

          const { data: dbWishlist, error: fetchError } = await supabase
            .from('wishlist')
            .select('product_id')
            .eq('user_id', user.id);

          if (fetchError) {
            console.error('Error fetching wishlist from database:', fetchError);
            return;
          }

          const dbProductIds = dbWishlist?.map(item => item.product_id) || [];
          useStore.setState({ wishlist: dbProductIds });

          hasLoadedRef.current = true;
        } catch (error) {
          console.error('Error loading wishlist from database:', error);
        }
      } else {
        // Guest user - load from localStorage
        const guestWishlist = getGuestWishlist();
        useStore.setState({ wishlist: guestWishlist });
        hasLoadedRef.current = true;
      }
    };

    loadWishlist();
  }, [user, authLoading]);

  // Merge guest wishlist with database when user logs in
  useEffect(() => {
    if (!user || !hasLoadedRef.current || isSyncingRef.current) return;

    isSyncingRef.current = true;

    const mergeGuestWishlist = async () => {
      try {
        if (!supabase) {
          console.warn('Supabase not configured, skipping wishlist merge');
          isSyncingRef.current = false;
          return;
        }

        // Get guest wishlist from localStorage
        const guestWishlist = getGuestWishlist();
        
        // Get wishlist from database
        const { data: dbWishlist, error: fetchError } = await supabase
          .from('wishlist')
          .select('product_id')
          .eq('user_id', user.id);

        if (fetchError) {
          console.error('Error fetching wishlist for merge:', fetchError);
          isSyncingRef.current = false;
          return;
        }

        const dbProductIds = dbWishlist?.map(item => item.product_id) || [];

        // Merge: add guest items that don't exist in database
        const itemsToAdd = guestWishlist.filter(id => !dbProductIds.includes(id));
        
        if (itemsToAdd.length > 0) {
          const { error: insertError } = await supabase
            .from('wishlist')
            .insert(
              itemsToAdd.map(productId => ({
                user_id: user.id,
                product_id: productId,
              }))
            );

          if (insertError) {
            console.error('Error inserting wishlist items:', insertError);
            isSyncingRef.current = false;
            return;
          }
        }

        // Update local store with merged items
        const mergedIds = [...new Set([...dbProductIds, ...guestWishlist])];
        useStore.setState({ wishlist: mergedIds });

        // Clear guest wishlist from localStorage after successful merge
        clearGuestWishlist();
        isSyncingRef.current = false;
      } catch (error) {
        console.error('Error merging guest wishlist:', error);
        isSyncingRef.current = false;
      }
    };

    mergeGuestWishlist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Reset flags when user logs out
  useEffect(() => {
    if (!user) {
      hasLoadedRef.current = false;
      isSyncingRef.current = false;
      
      // Load guest wishlist from localStorage when user logs out
      const guestWishlist = getGuestWishlist();
      useStore.setState({ wishlist: guestWishlist });
    }
  }, [user]);

  // Sync wishlist changes to database when user is logged in
  useEffect(() => {
    if (!user || !hasLoadedRef.current || isSyncingRef.current) return;
    if (!supabase) return;

    const syncToDatabase = async () => {
      try {
        const currentWishlist = useStore.getState().wishlist || [];
        const { data: dbWishlist, error: fetchError } = await supabase
          .from('wishlist')
          .select('product_id')
          .eq('user_id', user.id);

        if (fetchError) {
          console.error('Error fetching wishlist for sync:', fetchError);
          return;
        }

        const dbProductIds = dbWishlist?.map(item => item.product_id) || [];
        const localProductIds = currentWishlist;

        // Add missing items
        const toAdd = localProductIds.filter(id => !dbProductIds.includes(id));
        if (toAdd.length > 0) {
          const { error: insertError } = await supabase
            .from('wishlist')
            .insert(toAdd.map(productId => ({ user_id: user.id, product_id: productId })));
          if (insertError) {
            console.error('Error inserting wishlist items:', insertError);
          }
        }

        // Remove extra items
        const toRemove = dbProductIds.filter(id => !localProductIds.includes(id));
        if (toRemove.length > 0) {
          const { error: deleteError } = await supabase
            .from('wishlist')
            .delete()
            .eq('user_id', user.id)
            .in('product_id', toRemove);
          if (deleteError) {
            console.error('Error deleting wishlist items:', deleteError);
          }
        }
      } catch (error) {
        console.error('Error syncing wishlist to database:', error);
      }
    };

    const timeoutId = setTimeout(syncToDatabase, 500);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wishlist, user?.id]);

  // Save wishlist to localStorage for guest users
  useEffect(() => {
    if (user || !hasLoadedRef.current) return;
    
    saveGuestWishlist(wishlist);
  }, [wishlist, user]);
};

