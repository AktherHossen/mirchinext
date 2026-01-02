// Debug utility to check Supabase configuration
export const debugSupabaseConfig = () => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  
  console.log('=== Supabase Configuration Debug ===');
  console.log('URL:', url || 'NOT SET');
  console.log('URL Length:', url?.length || 0);
  console.log('Key:', key ? `${key.substring(0, 20)}...` : 'NOT SET');
  console.log('Key Length:', key?.length || 0);
  console.log('Key starts with eyJ:', key?.startsWith('eyJ') || false);
  console.log('All env vars:', Object.keys(import.meta.env).filter(k => k.startsWith('VITE_')));
  console.log('===================================');
  
  return {
    url,
    key,
    isConfigured: !!(url && key && url.startsWith('https://') && key.startsWith('eyJ')),
  };
};










































