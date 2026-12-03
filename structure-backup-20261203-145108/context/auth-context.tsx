import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import {
  getCurrentUser,
  login,
  registerInstitute,
  type AuthUser,
  type LoginCredentials,
  type RegisterCredentials,
} from '@/services/auth';

import {
  getAccessToken,
  removeAccessToken,
} from '@/services/token-storage';

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  signIn: (credentials: LoginCredentials) => Promise<void>;
  signUp: (credentials: RegisterCredentials) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      try {
        const token = await getAccessToken();

        if (token) {
          const currentUser = await getCurrentUser();

          if (mounted) {
            setUser(currentUser);
          }
        }
      } catch (error) {
        console.warn('Session restoration failed.');

        await removeAccessToken().catch(() => {});

        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    void restoreSession();

    return () => {
      mounted = false;
    };
  }, []);

  const signIn = useCallback(async (credentials: LoginCredentials) => {
    const session = await login(credentials);
    setUser(session.user);
  }, []);

  const signUp = useCallback(async (credentials: RegisterCredentials) => {
    const session = await registerInstitute(credentials);
    setUser(session.user);
  }, []);

  const signOut = useCallback(async () => {
    await removeAccessToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      signIn,
      signUp,
      signOut,
    }),
    [user, isLoading, signIn, signUp, signOut]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return context;
}