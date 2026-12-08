import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { apiRequest } from '../lib/api';
import { UserProfile } from '../types/app';

interface AiSenseiStatus {
  configured: boolean;
  used: number;
  limit: number;
}

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  roles: string[];
  isAdmin: boolean;
  aiSensei: AiSenseiStatus;
  loading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [aiSensei, setAiSensei] = useState<AiSenseiStatus>({
    configured: false,
    used: 0,
    limit: 20,
  });
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncServerProfile = useCallback(async () => {
    try {
      const data = await apiRequest<{
        profile: UserProfile;
        roles: string[];
        aiSensei: AiSenseiStatus;
      }>('/api/me', { requireToken: true });
      setProfile(data.profile);
      setRoles(data.roles);
      setAiSensei(data.aiSensei);
      setAuthError(null);
    } catch (err) {
      console.error('Failed to load /api/me:', err);
      setAuthError(err instanceof Error ? err.message : 'Gagal menyinkronkan profil.');
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await syncServerProfile();
      } else {
        setProfile(null);
        setRoles([]);
      }
      setLoading(false);
    });
    return () => unsub();
  }, [syncServerProfile]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
      await syncServerProfile();
      return true;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Jendela login ditutup sebelum selesai.');
      } else {
        setAuthError('Gagal masuk dengan akun Google. Pastikan popup tidak diblokir browser.');
      }
      return false;
    }
  }, [syncServerProfile]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    setRoles([]);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        roles,
        isAdmin: roles.includes('admin'),
        aiSensei,
        loading,
        authError,
        signInWithGoogle,
        logout,
        refreshProfile: syncServerProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }
  return ctx;
}
