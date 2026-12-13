import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiRequest, TokenStorage } from '../services/apiClient';
import { disconnectSocket } from '../services/socket';

interface User {
  id: string;
  email: string;
  role: 'creator' | 'publisher' | 'admin';
  adminLevel?: string;
  isEmailVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  profile: any | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isPublisherVerified: boolean;
  login: (emailOrUsername: string, password: string, mfaCode?: string) => Promise<any>;
  register: (data: any) => Promise<any>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    try {
      const storedToken = await TokenStorage.getAccessToken();
      if (!storedToken) {
        setUser(null);
        setProfile(null);
        setToken(null);
        setIsLoading(false);
        return;
      }

      setToken(storedToken);
      const data = await apiRequest('/auth/me');
      setUser(data.user);
      setProfile(data.profile);
    } catch {
      await TokenStorage.clearTokens();
      setUser(null);
      setProfile(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (emailOrUsername: string, password: string, mfaCode?: string) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { emailOrUsername, password, mfaCode },
      skipAuth: true,
    });

    if (data.mfaRequired) {
      return data;
    }

    if (data.tokens) {
      await TokenStorage.setAccessToken(data.tokens.accessToken);
      await TokenStorage.setRefreshToken(data.tokens.refreshToken);
      setToken(data.tokens.accessToken);
      setUser(data.user);
      setProfile(data.profile);
    }
    return data;
  };

  const register = async (formData: any) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: formData,
      skipAuth: true,
    });

    if (data.tokens) {
      await TokenStorage.setAccessToken(data.tokens.accessToken);
      await TokenStorage.setRefreshToken(data.tokens.refreshToken);
      setToken(data.tokens.accessToken);
      setUser(data.user);
      setProfile(data.profile);
    }
    return data;
  };

  const logout = async () => {
    try {
      const refreshToken = await TokenStorage.getRefreshToken();
      if (refreshToken) {
        await apiRequest('/auth/logout', {
          method: 'POST',
          body: { refreshToken },
        });
      }
    } catch {}

    await TokenStorage.clearTokens();
    disconnectSocket();
    setUser(null);
    setProfile(null);
    setToken(null);
  };

  const isPublisherVerified =
    user?.role === 'publisher' &&
    profile?.isVerified === true &&
    profile?.verificationStatus === 'approved';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        isAuthenticated: !!user,
        isLoading,
        isPublisherVerified,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
