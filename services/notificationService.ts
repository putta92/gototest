import { 
  collection, 
  doc, 
  addDoc, 
  getDocs, 
  query, 
  where,
  setDoc 
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { PushNotification, UserNotificationToken, User } from '@/types/firebase';
import { AuthService } from './authService';
import { Platform } from 'react-native';

export class NotificationService {
  
  static async requestPermission(): Promise<boolean> {
    try {
      if (Platform.OS === 'web') {
        // Web push notification permission
        if ('Notification' in window) {
          const permission = await Notification.requestPermission();
          return permission === 'granted';
        }
        return false;
      } else {
        // For mobile, you would use expo-notifications
        // This is a placeholder for mobile implementation
        console.log('Mobile notification permission not implemented yet');
        return false;
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  static async registerForPushNotifications(): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermission();
      if (!hasPermission) {
        return null;
      }

      if (Platform.OS === 'web') {
        // Web push notification registration
        if ('serviceWorker' in navigator && 'PushManager' in window && navigator.serviceWorker) {
          const registration = await navigator.serviceWorker.ready;
          
          // You would use your VAPID key here
          const vapidKey = process.env.EXPO_PUBLIC_VAPID_KEY || 'your-vapid-key';
          
          const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: this.urlBase64ToUint8Array(vapidKey)
          });
          
          const token = JSON.stringify(subscription);
          await this.saveUserToken(token, 'web');
          return token;
        }
        return null;
      } else {
        // For mobile, you would use expo-notifications
        // This is a placeholder for mobile implementation
        console.log('Mobile push notification registration not implemented yet');
        return null;
      }
    } catch (error) {
      console.error('Error registering for push notifications:', error);
      return null;
    }
  }

  private static urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  static async saveUserToken(token: string, platform: 'web' | 'ios' | 'android'): Promise<void> {
    try {
      const currentUser = await AuthService.getCurrentUser();
      if (!currentUser) {
        return;
      }

      const tokenData: Omit<UserNotificationToken, 'id'> = {
        userId: currentUser.id,
        token,
        platform,
        isActive: true,
        createdAt: new Date(),
        lastUsed: new Date()
      };

      // Use user ID + platform as document ID to avoid duplicates
      const tokenId = `${currentUser.id}_${platform}`;
      await setDoc(doc(db, 'userNotificationTokens', tokenId), tokenData);
    } catch (error) {
      console.error('Error saving user token:', error);
    }
  }

  static async sendPushNotification(notificationData: {
    title: string;
    body: string;
    data?: { [key: string]: string };
    targetAudience: 'all' | 'students' | 'teachers' | 'admins';
    relatedContentId?: string;
    relatedContentType?: 'blog' | 'exam' | 'video' | 'notes';
  }): Promise<string> {
    try {
      const currentUser = await AuthService.getCurrentUser();
      if (!currentUser) {
        throw new Error('Not authenticated');
      }

      // Get target users based on audience
      const targetUsers = await this.getTargetUsers(notificationData.targetAudience);
      
      // Get notification tokens for target users
      const tokens = await this.getUserTokens(targetUsers.map(u => u.id));
      
      let successCount = 0;
      let failureCount = 0;

      // Send notifications
      for (const token of tokens) {
        try {
          await this.sendSingleNotification(token, notificationData);
          successCount++;
        } catch (error) {
          console.error('Failed to send notification to token:', token.id, error);
          failureCount++;
        }
      }

      // Save notification record
      const notification: Omit<PushNotification, 'id'> = {
        title: notificationData.title,
        body: notificationData.body,
        data: notificationData.data,
        targetAudience: notificationData.targetAudience,
        sentAt: new Date(),
        sentBy: currentUser.id,
        totalRecipients: tokens.length,
        successCount,
        failureCount,
        relatedContentId: notificationData.relatedContentId,
        relatedContentType: notificationData.relatedContentType
      };

      const docRef = await addDoc(collection(db, 'notifications'), notification);
      return docRef.id;
    } catch (error) {
      console.error('Error sending push notification:', error);
      throw error;
    }
  }

  private static async getTargetUsers(audience: string): Promise<User[]> {
    try {
      const usersRef = collection(db, 'users');
      let q;

      if (audience === 'all') {
        q = query(usersRef, where('isActive', '==', true));
      } else {
        // Remove 's' from audience to match role (students -> student)
        const role = audience.slice(0, -1);
        q = query(
          usersRef, 
          where('role', '==', role),
          where('isActive', '==', true)
        );
      }

      const querySnapshot = await getDocs(q);
      const users: User[] = [];
      
      querySnapshot.forEach((doc) => {
        const userData = doc.data() as User;
        users.push({
          ...userData,
          id: doc.id
        });
      });

      return users;
    } catch (error) {
      console.error('Error getting target users:', error);
      return [];
    }
  }

  private static async getUserTokens(userIds: string[]): Promise<UserNotificationToken[]> {
    try {
      const tokensRef = collection(db, 'userNotificationTokens');
      const q = query(
        tokensRef,
        where('userId', 'in', userIds),
        where('isActive', '==', true)
      );

      const querySnapshot = await getDocs(q);
      const tokens: UserNotificationToken[] = [];
      
      querySnapshot.forEach((doc) => {
        const tokenData = doc.data();
        tokens.push({
          ...tokenData,
          id: doc.id,
          createdAt: tokenData.createdAt?.toDate ? tokenData.createdAt.toDate() : new Date(tokenData.createdAt),
          lastUsed: tokenData.lastUsed?.toDate ? tokenData.lastUsed.toDate() : new Date(tokenData.lastUsed)
        } as UserNotificationToken);
      });

      return tokens;
    } catch (error) {
      console.error('Error getting user tokens:', error);
      return [];
    }
  }

  private static async sendSingleNotification(
    token: UserNotificationToken, 
    notificationData: {
      title: string;
      body: string;
      data?: { [key: string]: string };
    }
  ): Promise<void> {
    try {
      if (token.platform === 'web') {
        // Web push notification
        if ('serviceWorker' in navigator && navigator.serviceWorker) {
          const registration = await navigator.serviceWorker.ready;
          
          // Show notification using Service Worker
          await registration.showNotification(notificationData.title, {
            body: notificationData.body,
            icon: '/icon.png',
            badge: '/badge.png',
            data: notificationData.data,
            actions: [
              {
                action: 'view',
                title: 'View',
                icon: '/view-icon.png'
              }
            ]
          });
        } else {
          // Fallback to simple browser notification
          if ('Notification' in window) {
            new Notification(notificationData.title, {
              body: notificationData.body,
              icon: '/icon.png'
            });
          }
        }
      } else {
        // For mobile platforms, you would use expo-notifications
        // This is a placeholder for mobile implementation
        console.log('Mobile notification sending not implemented yet');
      }
    } catch (error) {
      console.error('Error sending single notification:', error);
      throw error;
    }
  }

  static async initializeNotifications(): Promise<void> {
    try {
      // Register service worker for web push notifications
      if (Platform.OS === 'web' && 'serviceWorker' in navigator && navigator.serviceWorker) {
        try {
          await navigator.serviceWorker.register('/sw.js');
        } catch (swError) {
          console.warn('Service worker registration failed:', swError);
          return;
        }
        
        // Listen for notification clicks
        navigator.serviceWorker.addEventListener('message', (event) => {
          if (event.data && event.data.type === 'NOTIFICATION_CLICK') {
            // Handle notification click
            const { url } = event.data;
            if (url) {
              window.open(url, '_blank');
            }
          }
        });
      }

      // Auto-register for notifications if user is logged in
      const currentUser = await AuthService.getCurrentUser();
      if (currentUser) {
        await this.registerForPushNotifications();
      }
    } catch (error) {
      console.error('Error initializing notifications:', error);
    }
  }

  static async getNotificationHistory(): Promise<PushNotification[]> {
    try {
      const currentUser = await AuthService.getCurrentUser();
      if (!currentUser || !AuthService.hasPermission(currentUser, 'view_analytics')) {
        throw new Error('Insufficient permissions');
      }

      const notificationsRef = collection(db, 'notifications');
      const querySnapshot = await getDocs(notificationsRef);
      
      const notifications: PushNotification[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        notifications.push({
          ...data,
          id: doc.id,
          sentAt: data.sentAt?.toDate ? data.sentAt.toDate() : new Date(data.sentAt)
        } as PushNotification);
      });

      return notifications.sort((a, b) => b.sentAt.getTime() - a.sentAt.getTime());
    } catch (error) {
      console.error('Error getting notification history:', error);
      return [];
    }
  }
}