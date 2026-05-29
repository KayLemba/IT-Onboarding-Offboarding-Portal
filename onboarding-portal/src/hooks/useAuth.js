import { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const AuthContext = createContext(null);

/* Mock user for when Supabase is not configured */
const MOCK_USER = {
  id: 'mock-user',
  email: 'admin@exponent.co.zm',
  user_metadata: { full_name: 'IT Administrator' },
};

export function AuthProvider({ children }) {
  const [user,        setUser]        = useState(null);
  const [profile,     setProfile]     = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [authError,   setAuthError]   = useState(null);

  /* ── Load session on mount ── */
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setUser(MOCK_USER);
      setProfile({ id: 'mock-user', full_name: 'IT Administrator', email: 'admin@exponent.co.zm', role: 'it_admin' });
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      else { setProfile(null); setLoading(false); }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    setProfile(data);
    setLoading(false);
  };

  /* ── Sign up ── */
  const signUp = async (email, password, fullName) => {
    if (!isSupabaseConfigured) {
      return { error: { message: 'Sign up requires Supabase to be configured.' } };
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    return { error };
  };

  /* ── Sign in ── */
  const signIn = async (email, password) => {
    setAuthError(null);
    if (!isSupabaseConfigured) {
      /* Mock login — accept any credentials */
      setUser(MOCK_USER);
      setProfile({ id: 'mock-user', full_name: 'IT Administrator', email, role: 'it_admin' });
      return { error: null };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError(error.message);
    return { error };
  };

  /* ── Sign out ── */
  const signOut = async () => {
    if (!isSupabaseConfigured) {
      setUser(null);
      setProfile(null);
      return;
    }
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  };

  /* ── Role helpers ── */
  const role     = profile?.role ?? 'viewer';
  const isAdmin  = role === 'it_admin';
  const isHR     = role === 'hr';
  const fullName = profile?.full_name || user?.user_metadata?.full_name || user?.email || 'User';

  return (
    <AuthContext.Provider value={{ user, profile, role, isAdmin, isHR, fullName, loading, authError, signIn, signUp, signOut, fetchProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
