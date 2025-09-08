import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/config/firebase';
import type { Auth } from 'firebase/auth';
import { AuthService } from '@/services/authService';
import { User } from '@/types/firebase';
import DebugLogger from '@/utils/debugLogger';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithPhone: (phoneNumber: string, verificationCode?: string) => Promise<any>;
  signUp: (email: string, password: string, displayName: string, mobileNumber?: string) => Promise<void>;
  createUserByRole: (email: string, password: string, displayName: string, role: 'admin' | 'teacher' | 'student') => Promise<void>;
  signOut: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
  isRole: (role: string | string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth as Auth, async (firebaseUser: FirebaseUser | null) => {
      try {
        DebugLogger.log('AuthContext: Auth state changed', { hasUser: !!firebaseUser });
        setLoading(true);
        if (firebaseUser) {
          try {
            DebugLogger.log('AuthContext: Getting user data for:', firebaseUser.uid);
            const userData = await AuthService.getCurrentUser();
            
            // Temporarily allow students to access web platform for testing
            // if (userData?.role === 'student' && Platform.OS === 'web') {
            //   // Student should only access mobile app
            //   await AuthService.signOut();
            //   setUser(null);
            // } else {
            //   setUser(userData);
            // }
            DebugLogger.log('AuthContext: User data retrieved successfully');
            setUser(userData);
          } catch (error) {
            DebugLogger.error('AuthContext: Error getting user data:', error);
            // Don't set user to null immediately, try to get basic user info
            try {
              DebugLogger.log('AuthContext: Creating fallback user data');
              const basicUserData = {
                id: firebaseUser.uid,
                email: firebaseUser.email || '',
                displayName: firebaseUser.displayName || 'User',
                role: 'student', // Default role
                createdAt: new Date(),
                lastLoginAt: new Date(),
                subscription: 'free',
                isActive: true,
                permissions: ['take_exams', 'view_content', 'edit_profile']
              };
              setUser(basicUserData);
              DebugLogger.log('AuthContext: Fallback user data set');
            } catch (fallbackError) {
              DebugLogger.error('AuthContext: Fallback user data creation failed:', fallbackError);
              setUser(null);
            }
          }
        } else {
          DebugLogger.log('AuthContext: No Firebase user, setting user to null');
          setUser(null);
        }
      } catch (error) {
        DebugLogger.error('AuthContext: Auth state change error:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const userData = await AuthService.signIn(email, password);
      
      // Temporarily allow students to access web platform for testing
      // if (userData.role === 'student' && Platform.OS === 'web') {
      //   await AuthService.signOut();
      //   throw new Error('Students can only access the mobile app. Please download our mobile app for the best learning experience.');
      // }
      
      setUser(userData);
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      const userData = await AuthService.signInWithGoogle();
      
      // Prevent students from accessing web platform
      if (userData.role === 'student' && Platform.OS === 'web') {
        await AuthService.signOut();
        throw new Error('Students can only access the mobile app. Please download our mobile app for the best learning experience.');
      }
      
      setUser(userData);
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signInWithPhone = async (phoneNumber: string, verificationCode?: string) => {
    setLoading(true);
    try {
      const result = await AuthService.signInWithPhone(phoneNumber, verificationCode);
      
      if (result.user) {
        // Prevent students from accessing web platform
        if (result.user.role === 'student' && Platform.OS === 'web') {
          await AuthService.signOut();
          throw new Error('Students can only access the mobile app. Please download our mobile app for the best learning experience.');
        }
        
        setUser(result.user);
      }
      
      return result;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };
  const signUp = async (email: string, password: string, displayName: string, mobileNumber?: string) => {
    setLoading(true);
    try {
      DebugLogger.log('AuthContext: Starting signup process');
      const userData = await AuthService.signUp(email, password, displayName, mobileNumber);
      DebugLogger.log('AuthContext: Signup successful, setting user data');
      setUser(userData);
    } catch (error) {
      DebugLogger.error('AuthContext: Signup failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const createUserByRole = async (email: string, password: string, displayName: string, role: 'admin' | 'teacher' | 'student') => {
    setLoading(true);
    try {
      if (!user) throw new Error('Not authenticated');
      await AuthService.createUserByRole(email, password, displayName, role, user.id);
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      console.log('AuthContext: Starting sign out...');
      setLoading(true);
      await AuthService.signOut();
      console.log('AuthContext: Firebase sign out successful');
      setUser(null);
      console.log('AuthContext: User state cleared');
    } catch (error) {
      console.error('AuthContext: Logout error:', error);
      // Even if signOut fails, clear the user state
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    return AuthService.hasPermission(user, permission);
  };

  const isRole = (role: string | string[]): boolean => {
    if (!user) return false;
    const userRole = user.role.toLowerCase();
    if (Array.isArray(role)) {
      return role.map(r => r.toLowerCase()).includes(userRole);
    }
    return userRole === role.toLowerCase();
  };

  const value = {
    user,
    loading,
    signIn,
    signInWithGoogle,
    signInWithPhone,
    signUp,
    createUserByRole,
    signOut,
    hasPermission,
    isRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}