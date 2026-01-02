import { createClient } from '@supabase/supabase-js';

// Get Supabase URL and anon key from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Create Supabase client (will work even if env vars are not set, but won't connect)
// This allows the app to run and show connection errors instead of crashing
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  }
);

// Export a function to check if Supabase is configured
export const isSupabaseConfigured = (): boolean => {
  return !!(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'your-project-url-here' &&
    supabaseAnonKey !== 'your-anon-key-here' &&
    supabaseUrl !== 'https://placeholder.supabase.co' &&
    supabaseAnonKey !== 'placeholder-key'
  );
};

// Helper function to get the current user
export const getCurrentUser = async () => {
  // First try to get session (more reliable, handles refresh automatically)
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  
  if (sessionError) throw sessionError;
  if (session?.user) return session.user;
  
  // Fallback to getUser if session is not available
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error) throw error;
  return user;
};

// Helper function to sign in
export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
};

// Helper function to sign up
export const signUp = async (email: string, password: string, metadata?: { full_name?: string }) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: metadata?.full_name || '',
      },
    },
  });
  if (error) throw error;
  return data;
};

// Helper function to sign in with Google
export const signInWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  });
  if (error) throw error;
  // Note: OAuth redirect happens immediately, this function doesn't wait for completion
  return data;
};

// Helper function to sign out
export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

// Helper function to listen to auth state changes
export const onAuthStateChange = (callback: (event: string, session: any) => void) => {
  return supabase.auth.onAuthStateChange(callback);
};

// Helper function to check if the current user is an admin
export const checkIsAdmin = async (userId?: string): Promise<boolean> => {
  try {
    let userIdToCheck = userId;
    
    // If no userId provided, get current user
    if (!userIdToCheck) {
      const user = await getCurrentUser();
      if (!user) return false;
      userIdToCheck = user.id;
    }

    // Check if user is in admin_users table
    const { data, error } = await supabase
      .from('admin_users')
      .select('id')
      .eq('id', userIdToCheck)
      .maybeSingle();

    if (error) {
      console.error('Error checking admin status:', error);
      return false;
    }

    return !!data;
  } catch (error) {
    console.error('Error in checkIsAdmin:', error);
    return false;
  }
};
