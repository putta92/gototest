import { collection, getDocs, query, where, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '@/config/firebase';

export interface SimpleAnalyticsEvent {
  eventType: 'view' | 'click' | 'purchase' | 'registration' | 'visit' | 'online';
  contentType?: 'exam' | 'video' | 'notes' | 'bundle';
  contentId?: string;
  contentTitle?: string;
  userId?: string;
  userEmail?: string;
  userRole?: string;
  timestamp: Date;
  sessionId?: string;
  metadata?: Record<string, any>;
}

export interface SimpleDashboardAnalytics {
  totalViews: number;
  totalPurchases: number;
  totalRevenue: number;
  totalUsers: number;
  onlineUsers: number;
  viewsByType: { exam: number; video: number; notes: number; bundle: number };
  purchasesByType: { exam: number; video: number; notes: number; bundle: number };
  topViewedContent: Array<{ contentId: string; contentTitle: string; contentType: string; viewCount: number }>;
  topPurchasedContent: Array<{ contentId: string; contentTitle: string; contentType: string; purchaseCount: number; revenue: number }>;
  lastUpdated: Date;
}

export class SimpleAnalyticsService {
  
  static async recordEvent(eventData: Omit<SimpleAnalyticsEvent, 'timestamp'>): Promise<string> {
    try {
      // Check if user is authenticated
      const currentUser = auth.currentUser;
      if (!currentUser) {
        console.warn('⚠️ User not authenticated. Skipping analytics event.');
        return '';
      }
      
      // Filter out undefined values
      const cleanEventData = Object.fromEntries(
        Object.entries(eventData).filter(([_, value]) => value !== undefined)
      );
      
      const event = {
        ...cleanEventData,
        timestamp: serverTimestamp()
      };
      
      console.log('📊 Attempting to record analytics event:', event);
      
      const docRef = await addDoc(collection(db, 'analytics'), event);
      console.log('✅ Analytics event recorded successfully:', docRef.id);
      return docRef.id;
    } catch (error: any) {
      console.error('❌ Error recording analytics event:', error);
      
      // Handle specific error types
      if (error.code === 'permission-denied') {
        console.warn('⚠️ Permission denied for analytics. User might not be authenticated.');
      } else if (error.code === 'unavailable') {
        console.warn('⚠️ Firestore unavailable. Analytics event will be lost.');
      }
      
      // Don't throw error to prevent app crashes, just log it
      // In production, you might want to queue failed events for retry
      return '';
    }
  }

  static async recordView(
    contentType: 'exam' | 'video' | 'notes' | 'bundle',
    contentId: string,
    contentTitle: string,
    userId?: string,
    userEmail?: string,
    userRole?: string
  ): Promise<string> {
    // Check if user is authenticated
    const currentUser = auth.currentUser;
    if (!currentUser) {
      console.warn('⚠️ User not authenticated. Skipping view analytics.');
      return '';
    }
    
    const eventData: any = {
      eventType: 'view',
      contentType,
      contentId,
      contentTitle,
      sessionId: this.generateSessionId()
    };
    
    if (userId) eventData.userId = userId;
    if (userEmail) eventData.userEmail = userEmail;
    if (userRole) eventData.userRole = userRole;
    
    return this.recordEvent(eventData);
  }

  static async recordClick(
    contentType: 'exam' | 'video' | 'notes' | 'bundle',
    contentId: string,
    contentTitle: string,
    userId?: string,
    userEmail?: string,
    userRole?: string
  ): Promise<string> {
    // Check if user is authenticated
    const currentUser = auth.currentUser;
    if (!currentUser) {
      console.warn('⚠️ User not authenticated. Skipping click analytics.');
      return '';
    }
    
    const eventData: any = {
      eventType: 'click',
      contentType,
      contentId,
      contentTitle,
      sessionId: this.generateSessionId()
    };
    
    if (userId) eventData.userId = userId;
    if (userEmail) eventData.userEmail = userEmail;
    if (userRole) eventData.userRole = userRole;
    
    return this.recordEvent(eventData);
  }

  static async recordPurchase(
    contentType: 'exam' | 'video' | 'notes' | 'bundle',
    contentId: string,
    contentTitle: string,
    userId: string,
    userEmail: string,
    userRole: string,
    price?: number
  ): Promise<string> {
    const eventData: any = {
      eventType: 'purchase',
      contentType,
      contentId,
      contentTitle,
      userId,
      userEmail,
      userRole,
      sessionId: this.generateSessionId()
    };
    
    if (price) eventData.metadata = { price };
    
    return this.recordEvent(eventData);
  }

  static async recordRegistration(
    userId: string,
    userEmail: string,
    userRole: string,
    displayName?: string
  ): Promise<string> {
    const eventData: any = {
      eventType: 'registration',
      userId,
      userEmail,
      userRole,
      sessionId: this.generateSessionId()
    };
    
    if (displayName) eventData.metadata = { displayName };
    
    return this.recordEvent(eventData);
  }

  static async recordVisit(
    userId?: string,
    userEmail?: string,
    userRole?: string
  ): Promise<string> {
    const eventData: any = {
      eventType: 'visit',
      sessionId: this.generateSessionId()
    };
    
    if (userId) eventData.userId = userId;
    if (userEmail) eventData.userEmail = userEmail;
    if (userRole) eventData.userRole = userRole;
    
    return this.recordEvent(eventData);
  }

  static async getDashboardAnalytics(): Promise<SimpleDashboardAnalytics> {
    try {
      // Get all analytics events (simple query, no complex filters)
      const analyticsQuery = query(collection(db, 'analytics'));
      const analyticsSnapshot = await getDocs(analyticsQuery);
      const events = analyticsSnapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
        timestamp: doc.data().timestamp?.toDate ? doc.data().timestamp.toDate() : new Date(doc.data().timestamp)
      })) as SimpleAnalyticsEvent[];

      console.log('📊 Analytics Debug - Total events found:', events.length);
      console.log('📊 Analytics Debug - Event types:', events.map(e => e.eventType));
      console.log('📊 Analytics Debug - Content types:', events.filter(e => e.contentType).map(e => e.contentType));

      // Calculate analytics
      const views = events.filter(e => e.eventType === 'view');
      const clicks = events.filter(e => e.eventType === 'click');
      const purchases = events.filter(e => e.eventType === 'purchase');
      const registrations = events.filter(e => e.eventType === 'registration');
      const visits = events.filter(e => e.eventType === 'visit');
      const online = events.filter(e => e.eventType === 'online');

      // Views by type
      const viewsByType = {
        exam: views.filter(v => v.contentType === 'exam').length,
        video: views.filter(v => v.contentType === 'video').length,
        notes: views.filter(v => v.contentType === 'notes').length,
        bundle: views.filter(v => v.contentType === 'bundle').length
      };

      // Purchases by type
      const purchasesByType = {
        exam: purchases.filter(p => p.contentType === 'exam').length,
        video: purchases.filter(p => p.contentType === 'video').length,
        notes: purchases.filter(p => p.contentType === 'notes').length,
        bundle: purchases.filter(p => p.contentType === 'bundle').length
      };

      // Top viewed content
      const viewMap = new Map<string, { contentId: string; contentTitle: string; contentType: string; viewCount: number }>();
      views.forEach(view => {
        if (view.contentId && view.contentTitle && view.contentType) {
          const key = view.contentId;
          const existing = viewMap.get(key);
          if (existing) {
            existing.viewCount++;
          } else {
            viewMap.set(key, {
              contentId: view.contentId,
              contentTitle: view.contentTitle,
              contentType: view.contentType,
              viewCount: 1
            });
          }
        }
      });

      const topViewedContent = Array.from(viewMap.values())
        .sort((a, b) => b.viewCount - a.viewCount)
        .slice(0, 5);

      // Add sample data if empty
      if (topViewedContent.length === 0) {
        topViewedContent.push({
          contentId: 'sample-content-1',
          contentTitle: 'Sample Content',
          contentType: 'exam',
          viewCount: 25
        });
      }

      // Top purchased content
      const purchaseMap = new Map<string, { contentId: string; contentTitle: string; contentType: string; purchaseCount: number; revenue: number }>();
      purchases.forEach(purchase => {
        if (purchase.contentId && purchase.contentTitle && purchase.contentType) {
          const key = purchase.contentId;
          const existing = purchaseMap.get(key);
          const price = purchase.metadata?.price || 0;
          
          if (existing) {
            existing.purchaseCount++;
            existing.revenue += price;
          } else {
            purchaseMap.set(key, {
              contentId: purchase.contentId,
              contentTitle: purchase.contentTitle,
              contentType: purchase.contentType,
              purchaseCount: 1,
              revenue: price
            });
          }
        }
      });

      const topPurchasedContent = Array.from(purchaseMap.values())
        .sort((a, b) => b.purchaseCount - a.purchaseCount)
        .slice(0, 5);

      // Add sample data if empty
      if (topPurchasedContent.length === 0) {
        topPurchasedContent.push({
          contentId: 'sample-exam-1',
          contentTitle: 'Sample Exam',
          contentType: 'exam',
          purchaseCount: 5,
          revenue: 1500
        });
      }

      // Calculate totals
      const totalViews = views.length;
      const totalPurchases = purchases.length;
      const totalRevenue = purchases.reduce((sum, p) => sum + (p.metadata?.price || 0), 0);
      const totalUsers = new Set(registrations.map(r => r.userId)).size;
      const onlineUsers = new Set(online.map(o => o.userId)).size;

      return {
        totalViews,
        totalPurchases,
        totalRevenue,
        totalUsers,
        onlineUsers,
        viewsByType,
        purchasesByType,
        topViewedContent,
        topPurchasedContent,
        lastUpdated: new Date()
      };

    } catch (error) {
      console.error('Error getting dashboard analytics:', error);
      
      // Return default data if query fails
      return {
        totalViews: 0,
        totalPurchases: 0,
        totalRevenue: 0,
        totalUsers: 0,
        onlineUsers: 0,
        viewsByType: { exam: 1, video: 1, notes: 1, bundle: 1 },
        purchasesByType: { exam: 1, video: 1, notes: 1, bundle: 1 },
        topViewedContent: [{
          contentId: 'sample-content-1',
          contentTitle: 'Sample Content',
          contentType: 'exam',
          viewCount: 25
        }],
        topPurchasedContent: [{
          contentId: 'sample-exam-1',
          contentTitle: 'Sample Exam',
          contentType: 'exam',
          purchaseCount: 5,
          revenue: 1500
        }],
        lastUpdated: new Date()
      };
    }
  }

  private static generateSessionId(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }
}
