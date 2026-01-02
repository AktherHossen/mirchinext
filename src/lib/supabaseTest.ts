import { supabase, isSupabaseConfigured } from './supabase';

export interface ConnectionTestResult {
  connected: boolean;
  message: string;
  details?: {
    url?: string;
    hasAnonKey?: boolean;
    apiAccessible?: boolean;
    error?: string;
  };
}

/**
 * Test Supabase connection
 * @returns Connection test result
 */
export const testSupabaseConnection = async (): Promise<ConnectionTestResult> => {
  try {
    // Check if environment variables are set
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    // First check if Supabase is configured
    if (!isSupabaseConfigured()) {
      if (!supabaseUrl || supabaseUrl === 'your-project-url-here' || !supabaseUrl) {
        return {
          connected: false,
          message: '❌ Supabase URL not configured',
          details: {
            error: 'Please set VITE_SUPABASE_URL in your .env file',
          },
        };
      }

      if (!supabaseAnonKey || supabaseAnonKey === 'your-anon-key-here' || !supabaseAnonKey) {
        return {
          connected: false,
          message: '❌ Supabase API key not configured',
          details: {
            url: supabaseUrl,
            error: 'Please set VITE_SUPABASE_ANON_KEY in your .env file',
          },
        };
      }
    }

    // Try to access the API (health check)
    // First, let's try a simple auth check which doesn't require any tables
    let apiAccessible = false;
    let connectionError: string | undefined;
    
    try {
      // Try to get the current session (this tests the API connection)
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      
      // If we get a response (even if no session), the API is accessible
      if (sessionError) {
        // Check if it's a network/connection error
        if (sessionError.message.includes('fetch') || sessionError.message.includes('network') || sessionError.message.includes('Failed to fetch')) {
          connectionError = `Network error: ${sessionError.message}`;
        } else {
          // Other errors (like invalid key) still mean we reached the API
          apiAccessible = true;
          connectionError = sessionError.message;
        }
      } else {
        apiAccessible = true;
      }
    } catch (err: any) {
      connectionError = err?.message || 'Unknown error';
    }
    
    // If API is not accessible, return early
    if (!apiAccessible && connectionError) {
      return {
        connected: false,
        message: '❌ Failed to connect to Supabase API',
        details: {
          url: supabaseUrl,
          hasAnonKey: true,
          apiAccessible: false,
          error: connectionError,
        },
      };
    }
    
    // Now try a database query to test full connectivity
    const { data, error } = await supabase.from('_test_connection_').select('*').limit(0);

    // Even if the table doesn't exist, if we get a response (not a network error),
    // it means we can reach Supabase
    if (error) {
      // Check if it's a network error or just a table not found error
      // Various error messages that indicate the table doesn't exist (but connection works)
      const tableNotFoundErrors = [
        'relation',
        'does not exist',
        'Could not find the table',
        'schema cache',
        'relation "public._test_connection_" does not exist'
      ];
      
      const isTableNotFound = tableNotFoundErrors.some(msg => 
        error.message.toLowerCase().includes(msg.toLowerCase())
      );
      
      if (isTableNotFound) {
        // This is actually good - it means we connected but the test table doesn't exist
        return {
          connected: true,
          message: '✅ Successfully connected to Supabase!',
          details: {
            url: supabaseUrl,
            hasAnonKey: true,
            apiAccessible: true,
            error: 'Test table not found (this is expected - connection is working!)',
          },
        };
      }

      // Network or other connection error
      return {
        connected: false,
        message: '❌ Failed to connect to Supabase',
        details: {
          url: supabaseUrl,
          hasAnonKey: true,
          apiAccessible: false,
          error: error.message,
        },
      };
    }

    return {
      connected: true,
      message: '✅ Successfully connected to Supabase!',
      details: {
        url: supabaseUrl,
        hasAnonKey: true,
        apiAccessible: true,
      },
    };
  } catch (error: any) {
    return {
      connected: false,
      message: '❌ Connection test failed',
      details: {
        error: error?.message || 'Unknown error occurred',
      },
    };
  }
};

