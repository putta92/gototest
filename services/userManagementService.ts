import { 
  collection, 
  doc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy,
  where
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { AuthService } from '@/services/authService';
import { User } from '@/types/firebase';

export class UserManagementService {
  
  static async getAllUsers(): Promise<User[]> {
    try {
      console.log('UserManagementService: Starting to fetch all users...');
      const usersRef = collection(db, 'users');
      const q = query(usersRef, orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      console.log('UserManagementService: Query snapshot size:', querySnapshot.size);
      
      const users: User[] = [];
      querySnapshot.forEach((doc) => {
        const userData = doc.data() as User;
        console.log('UserManagementService: Processing user doc:', doc.id, userData);
        users.push({
          ...userData,
          id: doc.id,
          createdAt: userData.createdAt?.toDate ? userData.createdAt.toDate() : new Date(userData.createdAt || Date.now()),
          lastLoginAt: userData.lastLoginAt?.toDate ? userData.lastLoginAt.toDate() : new Date(userData.lastLoginAt || Date.now())
        });
      });
      
      console.log('UserManagementService: Returning users:', users.length);
      return users;
    } catch (error) {
      console.error('UserManagementService: Error getting all users:', error);
      throw new Error('Failed to fetch users');
    }
  }

  static async createUser(
    email: string,
    password: string,
    displayName: string,
    role: 'admin' | 'teacher' | 'student' | 'superadmin',
    createdByUserId: string
  ): Promise<User> {
    try {
      console.log('UserManagementService: Starting user creation...', {
        email,
        displayName,
        role,
        createdByUserId
      });

      // Verify the creator has permission to create this role
      const creator = await AuthService.getCurrentUser();
      console.log('UserManagementService: Current user:', creator?.role);
      
      if (!creator) {
        throw new Error('Not authenticated');
      }

      if (!AuthService.canCreateRole(creator.role, role)) {
        console.log('UserManagementService: Permission check failed');
        throw new Error('Insufficient permissions to create this user role');
      }

      console.log('UserManagementService: Permission check passed');

      // Check if email already exists
      const existingUsers = await this.getUsersByEmail(email);
      if (existingUsers.length > 0) {
        throw new Error('A user with this email already exists');
      }

      console.log('UserManagementService: Email check passed, creating user...');

      // Create the user
      const userData = await AuthService.createUserByRole(email, password, displayName, role, createdByUserId);
      console.log('UserManagementService: User created successfully:', userData.id);
      return userData;
    } catch (error) {
      console.error('UserManagementService: Error creating user:', error);
      throw error;
    }
  }

  static async updateUser(
    userId: string,
    updates: {
      displayName?: string;
      email?: string;
      role?: 'admin' | 'teacher' | 'student' | 'superadmin';
      isActive?: boolean;
    }
  ): Promise<void> {
    try {
      const currentUser = await AuthService.getCurrentUser();
      if (!currentUser) {
        throw new Error('Not authenticated');
      }

      // Get the user being updated
      const userToUpdate = await AuthService.get(userId);
      if (!userToUpdate) {
        throw new Error('User not found');
      }

      // Check permissions
      if (updates.role && !AuthService.canCreateRole(currentUser.role, updates.role)) {
        throw new Error('Insufficient permissions to assign this role');
      }

      // Cannot modify superadmin accounts
      if (userToUpdate.role === 'superadmin' && currentUser.role !== 'superadmin') {
        throw new Error('Cannot modify super admin account');
      }

      // If email is being updated, check for duplicates
      if (updates.email && updates.email !== userToUpdate.email) {
        const existingUsers = await this.getUsersByEmail(updates.email);
        if (existingUsers.length > 0) {
          throw new Error('A user with this email already exists');
        }
      }

      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        ...updates,
        updatedAt: new Date(),
        updatedBy: currentUser.id
      });
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  static async deleteUser(userId: string): Promise<void> {
    try {
      const currentUser = await AuthService.getCurrentUser();
      if (!currentUser) {
        throw new Error('Not authenticated');
      }

      // Get the user being deleted
      const userToDelete = await AuthService.get(userId);
      if (!userToDelete) {
        throw new Error('User not found');
      }

      // Cannot delete superadmin accounts
      if (userToDelete.role === 'superadmin') {
        throw new Error('Cannot delete super admin account');
      }

      // Check permissions
      if (!AuthService.canCreateRole(currentUser.role, userToDelete.role)) {
        throw new Error('Insufficient permissions to delete this user');
      }

      // Cannot delete yourself
      if (userId === currentUser.id) {
        throw new Error('Cannot delete your own account');
      }

      const userRef = doc(db, 'users', userId);
      await deleteDoc(userRef);
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  static async getUsersByEmail(email: string): Promise<User[]> {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', email.toLowerCase()));
      const querySnapshot = await getDocs(q);
      
      const users: User[] = [];
      querySnapshot.forEach((doc) => {
        const userData = doc.data() as User;
        users.push({
          ...userData,
          id: doc.id,
          createdAt: userData.createdAt?.toDate ? userData.createdAt.toDate() : new Date(userData.createdAt || Date.now()),
          lastLoginAt: userData.lastLoginAt?.toDate ? userData.lastLoginAt.toDate() : new Date(userData.lastLoginAt || Date.now())
        });
      });
      
      return users;
    } catch (error) {
      console.error('Error getting users by email:', error);
      return [];
    }
  }

  static async getUsersByRole(role: string): Promise<User[]> {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('role', '==', role), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      const users: User[] = [];
      querySnapshot.forEach((doc) => {
        const userData = doc.data() as User;
        users.push({
          ...userData,
          id: doc.id,
          createdAt: userData.createdAt?.toDate ? userData.createdAt.toDate() : new Date(userData.createdAt || Date.now()),
          lastLoginAt: userData.lastLoginAt?.toDate ? userData.lastLoginAt.toDate() : new Date(userData.lastLoginAt || Date.now())
        });
      });
      
      return users;
    } catch (error) {
      console.error('Error getting users by role:', error);
      return [];
    }
  }

  static async getActiveUsersCount(): Promise<number> {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('isActive', '==', true));
      const querySnapshot = await getDocs(q);
      return querySnapshot.size;
    } catch (error) {
      console.error('Error getting active users count:', error);
      return 0;
    }
  }

  static async getUserStats(): Promise<{
    total: number;
    active: number;
    inactive: number;
    byRole: { [role: string]: number };
  }> {
    try {
      const users = await this.getAllUsers();
      
      const stats = {
        total: users.length,
        active: users.filter(u => u.isActive).length,
        inactive: users.filter(u => !u.isActive).length,
        byRole: {} as { [role: string]: number }
      };

      // Count by role
      users.forEach(user => {
        stats.byRole[user.role] = (stats.byRole[user.role] || 0) + 1;
      });

      return stats;
    } catch (error) {
      console.error('Error getting user stats:', error);
      return {
        total: 0,
        active: 0,
        inactive: 0,
        byRole: {}
      };
    }
  }

  static async banUser(userId: string, reason: string, bannedBy: string): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        isBanned: true,
        banReason: reason,
        bannedAt: new Date(),
        bannedBy: bannedBy,
        updatedAt: new Date(),
        updatedBy: bannedBy
      });
    } catch (error) {
      console.error('UserManagementService: Error banning user:', error);
      throw new Error('Failed to ban user');
    }
  }

  static async unbanUser(userId: string, unbannedBy: string): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        isBanned: false,
        banReason: null,
        bannedAt: null,
        bannedBy: null,
        updatedAt: new Date(),
        updatedBy: unbannedBy
      });
    } catch (error) {
      console.error('UserManagementService: Error unbanning user:', error);
      throw new Error('Failed to unban user');
    }
  }
}