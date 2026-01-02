import { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, onAuthStateChange } from '@/lib/supabase';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let subscription: any = null;

    try {
      // Get initial session
      supabase.auth.getSession().then(({ data: { session }, error }) => {
        if (!mounted) return;
        if (error) {
          console.error('Error getting session:', error);
          setLoading(false);
          return;
        }
        setUser(session?.user ?? null);
        setLoading(false);
      }).catch((error) => {
        console.error('Error in getSession:', error);
        if (mounted) {
          setLoading(false);
        }
      });

      // Listen for auth changes
      try {
        const {
          data: { subscription: sub },
        } = onAuthStateChange((_event, session) => {
          if (!mounted) return;
          setUser(session?.user ?? null);
          setLoading(false);
        });
        subscription = sub;
      } catch (error) {
        console.error('Error setting up auth listener:', error);
        if (mounted) {
          setLoading(false);
        }
      }
    } catch (error) {
      console.error('Error in useAuth:', error);
      if (mounted) {
        setLoading(false);
      }
    }

    return () => {
      mounted = false;
      if (subscription) {
        try {
          subscription.unsubscribe();
        } catch (error) {
          console.error('Error unsubscribing:', error);
        }
      }
    };
  }, []);

  return { user, loading };
};
