import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';

const AuthCallback = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Handle the OAuth callback - Supabase automatically parses the URL hash
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Auth callback error:', error);
          navigate('/auth?error=callback_failed&message=' + encodeURIComponent(error.message));
          return;
        }

        if (session) {
          // Successfully authenticated
          const redirectTo = sessionStorage.getItem('redirectAfterLogin') || '/';
          sessionStorage.removeItem('redirectAfterLogin');
          navigate(redirectTo, { replace: true });
        } else {
          // Wait a bit and try again, sometimes the session needs a moment
          await new Promise(resolve => setTimeout(resolve, 500));
          const { data: { session: retrySession }, error: retryError } = await supabase.auth.getSession();
          
          if (retryError) {
            console.error('Retry auth callback error:', retryError);
            navigate('/auth?error=callback_failed');
            return;
          }
          
          if (retrySession) {
            const redirectTo = sessionStorage.getItem('redirectAfterLogin') || '/';
            sessionStorage.removeItem('redirectAfterLogin');
            navigate(redirectTo, { replace: true });
          } else {
            navigate('/auth?error=no_session');
          }
        }
      } catch (error: any) {
        console.error('Error handling auth callback:', error);
        navigate('/auth?error=callback_failed&message=' + encodeURIComponent(error.message || 'Unknown error'));
      }
    };

    handleAuthCallback();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
        <p className="text-muted-foreground">Completing sign in...</p>
      </div>
    </div>
  );
};

export default AuthCallback;



