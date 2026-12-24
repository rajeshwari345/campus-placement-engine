import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth as useClerkAuth, useUser, useClerk } from '@clerk/react';
import api, { setAuthTokenGetter } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || '';
export const isClerkKeyConfigured = Boolean(CLERK_PUBLISHABLE_KEY);

/**
 * Active provider when Clerk is properly configured with VITE_CLERK_PUBLISHABLE_KEY.
 */
const ClerkAuthBridge = ({ children }) => {
  const { isLoaded: authLoaded, isSignedIn, getToken } = useClerkAuth();
  const { user: clerkUser } = useUser();
  const { signOut } = useClerk();

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncError, setSyncError] = useState(null);

  // Register Clerk session token getter with Axios client
  useEffect(() => {
    setAuthTokenGetter(async () => {
      if (!isSignedIn) return null;
      return await getToken();
    });
    return () => setAuthTokenGetter(null);
  }, [isSignedIn, getToken]);

  const syncWithBackend = useCallback(async () => {
    if (!isSignedIn) {
      setUser(null);
      setProfile(null);
      setSyncError(null);
      return null;
    }

    try {
      setSyncLoading(true);
      setSyncError(null);
      const res = await api.post('/auth/sync');
      if (res.data.success) {
        setUser(res.data.data.user);
        setProfile(res.data.data.profile);
        return res.data.data.user;
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Could not sync your Clerk session with Supabase backend.';
      setSyncError(msg);
      console.error('[Auth Sync Error]', msg);
    } finally {
      setSyncLoading(false);
    }
    return null;
  }, [isSignedIn]);

  useEffect(() => {
    if (authLoaded) {
      syncWithBackend();
    }
  }, [authLoaded, isSignedIn, clerkUser?.id, syncWithBackend]);

  const logout = async () => {
    try {
      await api.post('/auth/logout').catch(() => {});
      await signOut({ redirectUrl: '/' });
      setUser(null);
      setProfile(null);
      toast.success('Signed out successfully');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const updateProfileState = (newProfile) => {
    setProfile(newProfile);
  };

  const loading = !authLoaded || (isSignedIn && syncLoading && !user);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        clerkUser,
        loading,
        syncError,
        isAuthenticated: Boolean(isSignedIn && user),
        isSignedIn: Boolean(isSignedIn),
        clerkConfigured: true,
        logout,
        refreshAuth: syncWithBackend,
        updateProfileState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Fallback provider when VITE_CLERK_PUBLISHABLE_KEY is not yet provided so public pages still work.
 */
const UnconfiguredAuthProvider = ({ children }) => (
  <AuthContext.Provider
    value={{
      user: null,
      profile: null,
      clerkUser: null,
      loading: false,
      syncError: null,
      isAuthenticated: false,
      isSignedIn: false,
      clerkConfigured: false,
      logout: () => {},
      refreshAuth: async () => null,
      updateProfileState: () => {},
    }}
  >
    {children}
  </AuthContext.Provider>
);

export const AuthProvider = ({ children }) => {
  if (!isClerkKeyConfigured) {
    return <UnconfiguredAuthProvider>{children}</UnconfiguredAuthProvider>;
  }
  return <ClerkAuthBridge>{children}</ClerkAuthBridge>;
};

export const useAuth = () => useContext(AuthContext);
