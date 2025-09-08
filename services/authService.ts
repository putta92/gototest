import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  PhoneAuthProvider,
  signInWithCredential,
  RecaptchaVerifier,
  signOut as firebaseSignOut,
  User as FirebaseUser,
  updateProfile,
  ConfirmationResult,
  signInWithPhoneNumber
} from 'firebase/auth';
import { doc, setDoc, getDoc, query, where, getDocs, collection } from 'firebase/firestore';
import { Platform } from 'react-native';
import { auth, db } from '@/config/firebase';
import type { Auth } from 'firebase/auth';
import { User } from '@/types/firebase';
import { SimpleAnalyticsService } from './simpleAnalyticsService';
import DebugLogger from '@/utils/debugLogger';

// Initialize Google Auth Provider
const googleProvider = new GoogleAuthProvider();

export class AuthService {
  static async signUp(
    email: string, 
    password: string, 
    displayName: string,
    mobileNumber?: string,
    role: 'admin' | 'teacher' | 'student' | 'superadmin' = 'student',
    createdBy?: string
  ): Promise<User> {
    try {
      DebugLogger.log('AuthService: signUp called with:', {
        email,
        displayName,
        role,
        createdBy
      });

      const userCredential = await createUserWithEmailAndPassword(auth as Auth, email, password);
      const firebaseUser = userCredential.user;
      
      DebugLogger.log('AuthService: Firebase user created:', firebaseUser.uid);
      
      // Update the user profile with display name
      await updateProfile(firebaseUser, { displayName });
      
      // Create user document in Firestore
      const userData: User = {
        id: firebaseUser.uid,
        email: firebaseUser.email!,
        displayName,
        mobileNumber,
        role,
        createdAt: new Date(),
        lastLoginAt: new Date(),
        subscription: 'free',
        isActive: true,
        permissions: this.getDefaultPermissions(role),
        ...(createdBy && { createdBy })
      };
      
      DebugLogger.log('AuthService: Creating Firestore document with data:', userData);
      await setDoc(doc(db, 'users', firebaseUser.uid), userData);
      
      // Record analytics for user registration
      try {
        await SimpleAnalyticsService.recordRegistration(
          firebaseUser.uid,
          firebaseUser.email!,
          role,
          displayName
        );
      } catch (error) {
        DebugLogger.error('Error recording registration analytics:', error);
      }
      
      DebugLogger.log('AuthService: User document created successfully');
      return userData;
    } catch (error: any) {
      DebugLogger.error('AuthService: Error in signUp:', error);
      throw new Error(error.message);
    }
  }

  static async signInWithGoogle(): Promise<User> {
    try {
      let userCredential;
      
      if (Platform.OS === 'web') {
        // Web implementation
        userCredential = await signInWithPopup(auth as Auth, googleProvider);
      } else {
        // Mobile implementation would need @react-native-google-signin/google-signin
        // For now, throw an error suggesting manual setup
        throw new Error('Google Sign-In on mobile requires additional setup. Please use email/password authentication.');
      }
      
      const firebaseUser = userCredential.user;
      
      // Check if user already exists
      let userData = await this.get(firebaseUser.uid);
      
      if (!userData) {
        // Create new user if doesn't exist
        userData = {
          id: firebaseUser.uid,
          email: firebaseUser.email!,
          displayName: firebaseUser.displayName || 'Google User',
          role: 'student', // Default role for Google sign-in
          createdAt: new Date(),
          lastLoginAt: new Date(),
          subscription: 'free',
          isActive: true,
          permissions: this.getDefaultPermissions('student'),
        };
        
        await setDoc(doc(db, 'users', firebaseUser.uid), userData);
      } else {
        // Update last login
        await setDoc(doc(db, 'users', firebaseUser.uid), { 
          lastLoginAt: new Date() 
        }, { merge: true });
        userData.lastLoginAt = new Date();
      }
      
      if (!userData.isActive) {
        throw new Error('Account has been deactivated. Please contact administrator.');
      }
      
      return userData;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  static async signInWithPhone(phoneNumber: string, verificationCode?: string): Promise<{
    confirmationResult?: ConfirmationResult;
    user?: User;
  }> {
    try {
      if (Platform.OS === 'web') {
        if (!verificationCode) {
          // Step 1: Send verification code
          if (!(window as any).recaptchaVerifier) {
            (window as any).recaptchaVerifier = new RecaptchaVerifier(auth as Auth, 'recaptcha-container', {
              'size': 'invisible',
              'callback': () => {
                // reCAPTCHA solved
              }
            });
          }
          
          const confirmationResult = await signInWithPhoneNumber(auth as Auth, phoneNumber, (window as any).recaptchaVerifier);
          return { confirmationResult };
        } else {
          // Step 2: Verify code (this should be called with the confirmationResult from step 1)
          throw new Error('Phone authentication requires two-step process. Please handle confirmationResult.confirm(verificationCode)');
        }
      } else {
        // Mobile implementation would need expo-firebase-auth or similar
        throw new Error('Phone Sign-In on mobile requires additional setup. Please use email/password authentication.');
      }
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  static async confirmPhoneSignIn(confirmationResult: ConfirmationResult, verificationCode: string): Promise<User> {
    try {
      const userCredential = await confirmationResult.confirm(verificationCode);
      const firebaseUser = userCredential.user;
      
      // Check if user already exists
      let userData = await this.get(firebaseUser.uid);
      
      if (!userData) {
        // Create new user if doesn't exist
        userData = {
          id: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || `User ${firebaseUser.phoneNumber}`,
          role: 'student', // Default role for phone sign-in
          createdAt: new Date(),
          lastLoginAt: new Date(),
          subscription: 'free',
          isActive: true,
          permissions: this.getDefaultPermissions('student'),
        };
        
        await setDoc(doc(db, 'users', firebaseUser.uid), userData);
      } else {
        // Update last login
        await setDoc(doc(db, 'users', firebaseUser.uid), { 
          lastLoginAt: new Date() 
        }, { merge: true });
        userData.lastLoginAt = new Date();
      }
      
      if (!userData.isActive) {
        throw new Error('Account has been deactivated. Please contact administrator.');
      }
      
      return userData;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }
  static async createUserByRole(
    email: string,
    password: string,
    displayName: string,
    role: 'admin' | 'teacher' | 'student' | 'superadmin',
    createdByUserId: string
  ): Promise<User> {
    console.log('AuthService: createUserByRole called with:', {
      email,
      displayName,
      role,
      createdByUserId
    });

    // Verify the creator has permission to create this role
    const creator = await this.getCurrentUser();
    console.log('AuthService: Current creator:', creator?.role);
    
    if (!creator || !this.canCreateRole(creator.role, role)) {
      console.log('AuthService: Permission check failed');
      throw new Error('Insufficient permissions to create this user role');
    }

    console.log('AuthService: Permission check passed, calling signUp...');
    return this.signUp(email, password, displayName, role, createdByUserId);
  }

  static canCreateRole(creatorRole: string, targetRole: string): boolean {
    console.log('AuthService: canCreateRole check:', { creatorRole, targetRole });
    
    const permissions = {
      superadmin: ['admin', 'teacher', 'student'],
      admin: ['teacher', 'student'],
      teacher: ['student'],
      student: []
    };
    
    const allowedRoles = permissions[creatorRole as keyof typeof permissions] || [];
    const hasPermission = allowedRoles.includes(targetRole as any);
    
    console.log('AuthService: Permission check result:', {
      creatorRole,
      targetRole,
      allowedRoles,
      hasPermission
    });
    
    return hasPermission;
  }

  static getDefaultPermissions(role: string): string[] {
    const permissions = {
      superadmin: ['*'], // All permissions
      admin: [
        'manage_users',
        'manage_exams',
        'manage_content',
        'manage_categories',
        'view_analytics',
        'system_settings'
      ],
      teacher: [
        'create_students',
        'manage_exams',
        'manage_content',
        'view_student_progress',
        'manage_categories'
      ],
      student: [
        'take_exams',
        'view_content',
        'edit_profile'
      ]
    };
    
    return permissions[role as keyof typeof permissions] || [];
  }
  
  static async signIn(email: string, password: string): Promise<User> {
    try {
      console.log('AuthService: Starting sign in for email:', email);
      
      const userCredential = await signInWithEmailAndPassword(auth as Auth, email, password);
      const firebaseUser = userCredential.user;
      
      console.log('AuthService: Firebase authentication successful, UID:', firebaseUser.uid);
      
      // Get user data first to check if account is active
      const userRef = doc(db, 'users', firebaseUser.uid);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        console.error('AuthService: User document not found in Firestore');
        throw new Error('User account not found');
      }
      
      const userData = { id: userDoc.id, ...userDoc.data() } as User;
      console.log('AuthService: User data retrieved:', {
        id: userData.id,
        email: userData.email,
        role: userData.role,
        isActive: userData.isActive
      });
      
      if (!userData.isActive) {
        console.error('AuthService: User account is deactivated');
        throw new Error('Account has been deactivated. Please contact administrator.');
      }
      
      // Update last login
      await setDoc(userRef, { lastLoginAt: new Date() }, { merge: true });
      
      console.log('AuthService: Sign in successful, returning user data');
      return { ...userData, lastLoginAt: new Date() };
    } catch (error: any) {
      console.error('AuthService: Sign in error:', error);
      throw new Error(error.message);
    }
  }
  
  static async validateUserRole(userId: string, requiredRoles: string[]): Promise<boolean> {
    try {
      const user = await this.getCurrentUser();
      if (!user) return false;
      
      return requiredRoles.includes(user.role) && user.isActive;
    } catch (error) {
      return false;
    }
  }

  static hasPermission(user: User, permission: string): boolean {
    if (!user.isActive) return false;
    if (user.permissions?.includes('*')) return true;
    return user.permissions?.includes(permission) || false;
  }

  static async deactivateUser(userId: string): Promise<void> {
    const currentUser = await this.getCurrentUser();
    if (!currentUser || currentUser.role === 'student') {
      throw new Error('Insufficient permissions');
    }
    
    // Cannot deactivate superadmin accounts
    const targetUser = await this.get(userId);
    if (targetUser?.role === 'superadmin') {
      throw new Error('Cannot deactivate superadmin account');
    }
    
    await setDoc(doc(db, 'users', userId), { 
      isActive: false,
      deactivatedAt: new Date(),
      deactivatedBy: currentUser.id
    }, { merge: true });
  }

  static async get(userId: string): Promise<User | null> {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        return { id: userDoc.id, ...userDoc.data() } as User;
      }
      return null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  static async signOut(): Promise<void> {
    try {
      console.log('AuthService: Starting Firebase sign out...');
      await firebaseSignOut(auth as Auth);
      console.log('AuthService: Firebase sign out successful');
    } catch (error: any) {
      console.error('AuthService: Firebase sign out error:', error);
      throw new Error(error.message);
    }
  }
  
  static async getCurrentUser(): Promise<User | null> {
    try {
      DebugLogger.log('AuthService: getCurrentUser called');
      const firebaseUser = (auth as Auth).currentUser;
      if (!firebaseUser) {
        DebugLogger.log('AuthService: No Firebase user found');
        return null;
      }
      
      DebugLogger.log('AuthService: Firebase user found:', firebaseUser.uid);
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        DebugLogger.log('AuthService: User document found in Firestore');
        return { 
          id: userDoc.id, 
          ...userData,
          createdAt: userData.createdAt?.toDate ? userData.createdAt.toDate() : new Date(userData.createdAt),
          lastLoginAt: userData.lastLoginAt?.toDate ? userData.lastLoginAt.toDate() : new Date(userData.lastLoginAt)
        } as User;
      }
      
      // If user document doesn't exist, create a basic one
      DebugLogger.log('AuthService: User document not found, creating basic user data');
      const basicUserData: User = {
        id: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || 'User',
        role: 'student',
        createdAt: new Date(),
        lastLoginAt: new Date(),
        subscription: 'free',
        isActive: true,
        permissions: ['take_exams', 'view_content', 'edit_profile']
      };
      
      // Try to save the basic user data
      try {
        await setDoc(doc(db, 'users', firebaseUser.uid), basicUserData);
        DebugLogger.log('AuthService: Basic user data created successfully');
      } catch (saveError) {
        DebugLogger.error('AuthService: Failed to save basic user data:', saveError);
      }
      
      return basicUserData;
    } catch (error) {
      DebugLogger.error('AuthService: Error getting current user:', error);
      return null;
    }
  }

  static async checkIsSuperAdmin(): Promise<boolean> {
    // Check if any superadmin exists
    try {
      const q = query(collection(db, 'users'), where('role', '==', 'superadmin'));
      const querySnapshot = await getDocs(q);
      return !querySnapshot.empty;
    } catch (error) {
      console.error('Error checking superadmin:', error);
      return false;
    }
  }

  static async createSuperAdmin(email: string, password: string, displayName: string): Promise<User> {
    // This should only be called during initial setup
    const hasSuperAdmin = await this.checkIsSuperAdmin();
    if (hasSuperAdmin) {
      throw new Error('Super admin already exists');
    }

    return this.signUp(email, password, displayName, 'superadmin');
  }
}