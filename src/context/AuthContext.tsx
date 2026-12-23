import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { configureAuthRefresh, setAccessToken } from '../services/api';
import { authService } from '../services/authService';
import {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  RegisterResult,
  ResendVerificationResult,
  UpdateProfilePayload,
  User,
  VerifyEmailResult,
} from '../types/auth';

/**
 * Non-sensitive boolean marker indicating the browser likely holds an HttpOnly
 * refresh cookie. Prevents firing guaranteed-401 refresh calls for logged-out
 * visitors on /login or /register. Never stores any JWT or user data.
 */
const SESSION_HINT_KEY = 'docubrief_has_session';

/**
 * Module-scoped single-flight refresh promise so React StrictMode double-mounts
 * and concurrent 401 responses never send the same rotating refresh cookie twice
 * (which the backend would treat as token reuse and revoke the session).
 */
let inFlightRefreshPromise: Promise<AuthResponse> | null = null;

function runSingleFlightRefresh(): Promise<AuthResponse> {
  if (!inFlightRefreshPromise) {
    inFlightRefreshPromise = authService.refreshSession().finally(() => {
      inFlightRefreshPromise = null;
    });
  }
  return inFlightRefreshPromise;
}

function hasSessionHint(): boolean {
  try {
    return localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function setSessionHint(active: boolean): void {
  try {
    if (active) {
      localStorage.setItem(SESSION_HINT_KEY, '1');
    } else {
      localStorage.removeItem(SESSION_HINT_KEY);
    }
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isInitializing: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<RegisterResult>;
  verifyEmail: (token: string) => Promise<VerifyEmailResult>;
  resendVerification: (email: string) => Promise<ResendVerificationResult>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const applySession = useCallback((nextToken: string, nextUser: User) => {
    setAccessToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setSessionHint(true);
  }, []);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setToken(null);
    setUser(null);
    setSessionHint(false);
  }, []);

  useEffect(() => {
    configureAuthRefresh(async () => {
      try {
        const refreshed = await runSingleFlightRefresh();
        applySession(refreshed.token, refreshed.user);
        return refreshed.token;
      } catch {
        clearSession();
        return null;
      }
    });

    if (!hasSessionHint()) {
      setIsInitializing(false);
      return () => {
        configureAuthRefresh(null);
      };
    }

    let active = true;
    runSingleFlightRefresh()
      .then((session) => {
        if (active) {
          applySession(session.token, session.user);
        }
      })
      .catch(() => {
        if (active) {
          clearSession();
        }
      })
      .finally(() => {
        if (active) {
          setIsInitializing(false);
        }
      });

    return () => {
      active = false;
      configureAuthRefresh(null);
    };
  }, [applySession, clearSession]);

  const login = async (payload: LoginPayload): Promise<User> => {
    const response = await authService.login(payload);
    applySession(response.token, response.user);
    return response.user;
  };

  const register = async (payload: RegisterPayload): Promise<RegisterResult> => {
    // Registration does not open a session until email ownership is verified.
    return authService.register(payload);
  };

  const verifyEmail = async (verificationToken: string): Promise<VerifyEmailResult> => {
    return authService.verifyEmail(verificationToken);
  };

  const resendVerification = async (email: string): Promise<ResendVerificationResult> => {
    return authService.resendVerification(email);
  };

  const updateProfile = async (payload: UpdateProfilePayload): Promise<User> => {
    const updated = await authService.updateProfile(payload);
    setUser(updated);
    return updated;
  };

  const logout = async (): Promise<void> => {
    try {
      await authService.logout();
    } catch {
      // Clear local auth state even if the server session has already expired.
    } finally {
      clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isInitializing,
        login,
        register,
        verifyEmail,
        resendVerification,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
