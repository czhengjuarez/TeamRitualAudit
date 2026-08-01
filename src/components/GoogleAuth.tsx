import React, { useEffect, useState, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { cardClass } from '@ops-forward/keel';
import { GOOGLE_AUTH_CONFIG } from '../config/google-auth';

interface GoogleUser {
  id: string;
  name: string;
  email: string;
  picture: string;
}

interface GoogleAuthProps {
  onSignIn: (user: GoogleUser) => void;
  onSignOut: () => void;
  onDeleteAccount?: (userId: string) => void | Promise<void>;
}

declare global {
  interface Window {
    google: any;
  }
}

export const GoogleAuth: React.FC<GoogleAuthProps> = ({ onSignIn, onSignOut, onDeleteAccount }) => {
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [buttonRendered, setButtonRendered] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const buttonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A session cookie outlives the Google credential, so check for an existing
    // one before asking the user to sign in again.
    const restoreSession = async () => {
      try {
        const response = await fetch('/api/auth/me', { credentials: 'include' });
        if (response.ok) {
          const { user: existing } = await response.json();
          setUser(existing);
          onSignIn(existing);
          setIsLoading(false);
          return true;
        }
      } catch {
        // Offline or API unavailable — fall through to the sign-in button.
      }
      return false;
    };

    restoreSession().then((restored) => {
      if (!restored) loadGoogleIdentityServices();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadGoogleIdentityServices = () => {
    // Load Google Identity Services
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogleAuth;
    script.onerror = () => {
      setError('Failed to load Google authentication');
      setIsLoading(false);
    };
    
    document.head.appendChild(script);
  };

  const initializeGoogleAuth = () => {
    if (!window.google?.accounts?.id) {
      setError('Google Identity Services not available');
      setIsLoading(false);
      return;
    }

    try {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_AUTH_CONFIG.clientId,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
        use_fedcm_for_prompt: false
      });

      // Render the sign-in button with retry logic
      setTimeout(() => {
        if (buttonRef.current) {
          try {
            window.google.accounts.id.renderButton(buttonRef.current, {
              theme: 'outline',
              size: 'large',
              width: 250,
              text: 'signin_with',
              shape: 'rectangular'
            });
            setButtonRendered(true);
          } catch (renderError) {
            console.error('Button render error:', renderError);
            setButtonRendered(false);
          }
        }
      }, 100);

      setIsLoading(false);
    } catch (err) {
      console.error('Google Auth initialization error:', err);
      setError('Failed to initialize Google authentication');
      setIsLoading(false);
    }
  };

  const handleManualSignIn = () => {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    }
  };

  const handleCredentialResponse = async (response: any) => {
    try {
      // Hand the raw credential to the Worker, which verifies its signature
      // against Google's keys and issues a session cookie. The browser never
      // decides who the user is — decoding the JWT here would be cosmetic.
      const result = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ credential: response.credential }),
      });

      if (!result.ok) {
        throw new Error(`Sign-in rejected (${result.status})`);
      }

      const { user: userData } = await result.json();
      setUser(userData);
      onSignIn(userData);
      setError(null);
    } catch (err) {
      console.error('Error establishing session:', err);
      setError('Failed to process Google sign-in');
    }
  };

  const handleSignOut = async () => {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect();
    }
    // Clear the server session too, or the next page load restores it.
    try {
      await fetch('/api/auth/session', { method: 'DELETE', credentials: 'include' });
    } catch (err) {
      console.error('Error clearing session:', err);
    }
    setUser(null);
    setShowDropdown(false);

    // Google Identity Services may not have been loaded if the session was
    // restored from a cookie on mount.
    if (!window.google?.accounts?.id) {
      loadGoogleIdentityServices();
    }

    // Re-render the Google sign-in button after sign out
    setTimeout(() => {
      if (buttonRef.current && window.google?.accounts?.id) {
        try {
          window.google.accounts.id.renderButton(buttonRef.current, {
            theme: 'outline',
            size: 'large',
            width: 250,
            text: 'signin_with',
            shape: 'rectangular'
          });
          setButtonRendered(true);
        } catch (renderError) {
          console.error('Button re-render error:', renderError);
          setButtonRendered(false);
        }
      }
    }, 100);
    onSignOut();
  };

  const handleDeleteAccount = async () => {
    if (user && onDeleteAccount) {
      // Must complete before signing out — the delete is authorized by the
      // session cookie that handleSignOut clears.
      await onDeleteAccount(user.id);
      await handleSignOut();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 text-sm text-red-700 dark:text-red-400 underline hover:no-underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (user) {
    return (
      <div className="relative">
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-300"
        >
          <img
            src={user.picture}
            alt={user.name}
            className="w-8 h-8 rounded-full"
          />
          <span className="font-medium text-gray-900 dark:text-gray-50">{user.name}</span>
          <ChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400" />
        </button>

        {showDropdown && (
          <div className={cardClass({ className: 'absolute right-0 mt-2 w-48 z-50 !p-0 overflow-hidden' })}>
            <div className="py-1">
              <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-50">{user.name}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{user.email}</p>
              </div>
              <button
                onClick={() => {
                  handleSignOut();
                  setShowDropdown(false);
                }}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 focus:outline-none"
              >
                Sign Out
              </button>
              <button
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete your account? This will permanently remove all your audit data and cannot be undone.')) {
                    handleDeleteAccount();
                    setShowDropdown(false);
                  }
                }}
                className="w-full text-left px-4 py-2 text-sm text-[var(--of-fg-danger)] hover:bg-[var(--of-bg-danger-tint)] focus:outline-none border-t border-gray-100 dark:border-gray-800"
              >
                Delete Account
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center">
      <div ref={buttonRef} className="google-signin-button"></div>
      {!buttonRendered && !isLoading && (
        <button
          onClick={handleManualSignIn}
          className="flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Sign in
        </button>
      )}
    </div>
  );
};
