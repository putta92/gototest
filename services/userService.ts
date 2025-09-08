import { db } from '@/config/firebase';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where, orderBy } from 'firebase/firestore';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '@/config/firebase';
import { User } from '@/types/firebase';

export class UserService {
  /**
   * Create a new user
   */
  static async createUser(userData: Omit<User, 'id'> & { password: string }): Promise<string> {
    try {
      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        userData.email,
        userData.password
      );
      
      const firebaseUser = userCredential.user;
      
      // Update the user's display name
      await updateProfile(firebaseUser, {
        displayName: userData.displayName,
      });
      
      // Create user document in Firestore
      const docRef = await addDoc(collection(db, 'users'), {
        ...userData,
        id: firebaseUser.uid,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      
      return firebaseUser.uid;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  /**
   * Get all users
   */
  static async getUsers(): Promise<User[]> {
    try {
      // Try to get users with orderBy first, fallback to simple query if it fails
      let usersSnapshot;
      try {
        usersSnapshot = await getDocs(
          query(collection(db, 'users'), orderBy('createdAt', 'desc'))
        );
      } catch (orderByError) {
        console.log('OrderBy failed, trying simple query:', orderByError);
        usersSnapshot = await getDocs(collection(db, 'users'));
      }
      
      console.log('UserService: Found', usersSnapshot.docs.length, 'users in Firebase');
      return usersSnapshot.docs.map(doc => {
        const data = doc.data();
      return {
        id: doc.id,
        email: data.email || '',
        displayName: data.displayName || data.name || 'Unknown User',
        mobileNumber: data.mobileNumber,
        role: data.role || 'student',
        subscription: data.subscription || 'free',
        isActive: data.isActive !== undefined ? data.isActive : true,
        isBanned: data.isBanned || false,
        banReason: data.banReason,
        bannedAt: data.bannedAt?.toDate(),
        bannedBy: data.bannedBy,
        permissions: data.permissions || [],
        createdBy: data.createdBy,
        deactivatedAt: data.deactivatedAt?.toDate(),
        deactivatedBy: data.deactivatedBy,
        updatedAt: data.updatedAt?.toDate() || new Date(),
        updatedBy: data.updatedBy,
        createdAt: data.createdAt?.toDate() || new Date(),
        lastLoginAt: data.lastLoginAt?.toDate(),
      } as User;
      });
    } catch (error) {
      console.error('Error getting users:', error);
      throw error;
    }
  }

  /**
   * Get user by ID
   */
  static async getUserById(userId: string): Promise<User | null> {
    try {
      const userDoc = await getDocs(
        query(collection(db, 'users'), where('__name__', '==', userId))
      );
      
      if (userDoc.empty) {
        return null;
      }

      const doc = userDoc.docs[0];
      return {
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        lastLoginAt: doc.data().lastLoginAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        deactivatedAt: doc.data().deactivatedAt?.toDate(),
        bannedAt: doc.data().bannedAt?.toDate(),
      } as User;
    } catch (error) {
      console.error('Error getting user by ID:', error);
      throw error;
    }
  }

  /**
   * Update a user
   */
  static async updateUser(userId: string, userData: Partial<User>): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        ...userData,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  /**
   * Delete a user
   */
  static async deleteUser(userId: string): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      await deleteDoc(userRef);
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  /**
   * Get users by role
   */
  static async getUsersByRole(role: string): Promise<User[]> {
    try {
      const usersSnapshot = await getDocs(
        query(
          collection(db, 'users'),
          where('role', '==', role),
          orderBy('createdAt', 'desc')
        )
      );
      return usersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        lastLoginAt: doc.data().lastLoginAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        deactivatedAt: doc.data().deactivatedAt?.toDate(),
        bannedAt: doc.data().bannedAt?.toDate(),
      })) as User[];
    } catch (error) {
      console.error('Error getting users by role:', error);
      throw error;
    }
  }

  /**
   * Get active users only
   */
  static async getActiveUsers(): Promise<User[]> {
    try {
      const usersSnapshot = await getDocs(
        query(
          collection(db, 'users'),
          where('isActive', '==', true),
          orderBy('createdAt', 'desc')
        )
      );
      return usersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        lastLoginAt: doc.data().lastLoginAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        deactivatedAt: doc.data().deactivatedAt?.toDate(),
        bannedAt: doc.data().bannedAt?.toDate(),
      })) as User[];
    } catch (error) {
      console.error('Error getting active users:', error);
      throw error;
    }
  }

  /**
   * Get premium users
   */
  static async getPremiumUsers(): Promise<User[]> {
    try {
      const usersSnapshot = await getDocs(
        query(
          collection(db, 'users'),
          where('subscription', '==', 'premium'),
          orderBy('createdAt', 'desc')
        )
      );
      return usersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        lastLoginAt: doc.data().lastLoginAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        deactivatedAt: doc.data().deactivatedAt?.toDate(),
        bannedAt: doc.data().bannedAt?.toDate(),
      })) as User[];
    } catch (error) {
      console.error('Error getting premium users:', error);
      throw error;
    }
  }

  /**
   * Ban a user
   */
  static async banUser(userId: string, reason: string, bannedBy: string): Promise<void> {
    try {
      await this.updateUser(userId, {
        isBanned: true,
        banReason: reason,
        bannedAt: new Date(),
        bannedBy,
        isActive: false,
      });
    } catch (error) {
      console.error('Error banning user:', error);
      throw error;
    }
  }

  /**
   * Unban a user
   */
  static async unbanUser(userId: string): Promise<void> {
    try {
      await this.updateUser(userId, {
        isBanned: false,
        banReason: undefined,
        bannedAt: undefined,
        bannedBy: undefined,
        isActive: true,
      });
    } catch (error) {
      console.error('Error unbanning user:', error);
      throw error;
    }
  }

  /**
   * Deactivate a user
   */
  static async deactivateUser(userId: string, deactivatedBy: string): Promise<void> {
    try {
      await this.updateUser(userId, {
        isActive: false,
        deactivatedAt: new Date(),
        deactivatedBy,
      });
    } catch (error) {
      console.error('Error deactivating user:', error);
      throw error;
    }
  }

  /**
   * Activate a user
   */
  static async activateUser(userId: string): Promise<void> {
    try {
      await this.updateUser(userId, {
        isActive: true,
        deactivatedAt: undefined,
        deactivatedBy: undefined,
      });
    } catch (error) {
      console.error('Error activating user:', error);
      throw error;
    }
  }
}

