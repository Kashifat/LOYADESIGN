import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '../services/authService';
import { Client, Conseiller, Admin, UserType, AuthResponse } from '../types';

interface AuthContextType {
  user: Client | Conseiller | Admin | null;
  userType: UserType | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Client | Conseiller | Admin | null>(null);
  const [userType, setUserType] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Charger l'utilisateur depuis localStorage au démarrage
    const storedUser = localStorage.getItem('user');
    const storedType = localStorage.getItem('userType');
    
    if (storedUser && storedType) {
      setUser(JSON.parse(storedUser));
      setUserType(storedType as UserType);
    }
    
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response: AuthResponse = await authService.connexionAuto(email, password);
      
      const { type, client, conseiller, admin } = response;
      let userData: Client | Conseiller | Admin | null = null;

      if (type === 'client' && client) {
        userData = client;
      } else if (type === 'conseiller' && conseiller) {
        userData = conseiller;
      } else if (type === 'admin' && admin) {
        userData = admin;
      }

      if (userData) {
        setUser(userData);
        setUserType(type);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('userType', type);
        
        // Petit délai avant redirection pour laisser le temps de voir le succès
        setTimeout(() => {
          if (type === 'admin') {
            window.location.href = '/admin';
          } else if (type === 'conseiller') {
            window.location.href = '/conseiller';
          } else if (type === 'client') {
            window.location.href = '/client';
          }
        }, 100);
      } else {
        throw new Error('❌ Données utilisateur invalides');
      }
    } catch (error: any) {
      console.error('Erreur de connexion:', error);
      
      // Messages d'erreur spécifiques
      if (error.response?.status === 401) {
        throw new Error('❌ Email ou mot de passe incorrect');
      } else if (error.response?.status === 404) {
        throw new Error('❌ Aucun compte trouvé avec cet email');
      } else if (error.response?.data?.message) {
        throw new Error('❌ ' + error.response.data.message);
      } else if (error.message && error.message.startsWith('❌')) {
        throw error;
      } else {
        throw new Error('❌ Erreur de connexion. Veuillez réessayer.');
      }
    }
  };

  const logout = () => {
    setUser(null);
    setUserType(null);
    localStorage.removeItem('user');
    localStorage.removeItem('userType');
    localStorage.removeItem('auth_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userType,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
};

export default AuthContext;
