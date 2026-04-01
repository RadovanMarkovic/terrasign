import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Session, User as SupaUser } from '@supabase/supabase-js';
import type { UserRole } from '@/types';

interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

interface AuthContextType {
  session: Session | null;
  user: AuthUser | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, role: UserRole) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = useCallback(async (supaUser: SupaUser) => {
    // Fetch profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('user_id', supaUser.id)
      .single();

    // Fetch role
    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', supaUser.id);

    const role = (roles && roles.length > 0 ? roles[0].role : 'buyer') as UserRole;

    // Check for pending role from signup
    const pendingRole = localStorage.getItem('pending_role');
    if (pendingRole) {
      await supabase.rpc('set_initial_role', { _role: pendingRole as any });
      localStorage.removeItem('pending_role');
      // Re-fetch roles after update
      const { data: updatedRoles } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', supaUser.id);
      const updatedRole = (updatedRoles && updatedRoles.length > 0 ? updatedRoles[0].role : 'buyer') as UserRole;
      setUser({
        id: supaUser.id,
        email: profile?.email || supaUser.email || '',
        fullName: profile?.full_name || supaUser.email || '',
        role: updatedRole,
      });
      return;
    }

    setUser({
      id: supaUser.id,
      email: profile?.email || supaUser.email || '',
      fullName: profile?.full_name || supaUser.email || '',
      role,
    });
  }, []);

  useEffect(() => {
    // Set up auth listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        if (session?.user) {
          // Use setTimeout to avoid Supabase deadlock
          setTimeout(() => fetchUserProfile(session.user), 0);
        } else {
          setUser(null);
        }
        setLoading(false);
      }
    );

    // THEN check existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        fetchUserProfile(session.user);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [fetchUserProfile]);

  const signUp = useCallback(async (email: string, password: string, fullName: string, role: UserRole) => {
    // Only buyer and seller can self-register
    const allowedPublicRoles: UserRole[] = ['buyer', 'seller'];
    if (!allowedPublicRoles.includes(role)) {
      return { error: 'This role cannot be registered publicly. Contact an administrator.' };
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) return { error: error.message };

    if (role !== 'buyer') {
      localStorage.setItem('pending_role', role);
    }

    return { error: null };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  }, []);

  return (
    <AuthContext.Provider value={{ session, user, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
