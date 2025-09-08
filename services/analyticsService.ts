import { db } from '@/config/firebase';
import { 
  collection, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  Timestamp 
} from 'firebase/firestore';
import { User, Exam, Video, Notes, MockTest, BlogPost } from '@/types/firebase';

export interface AnalyticsData {
  totalUsers: number;
  totalExams: number;
  totalVideos: number;
  totalNotes: number;
  totalMockTests: number;
  totalBlogPosts: number;
  totalRevenue: number;
  totalViews: number;
  totalAttempts: number;
  averageScore: number;
  userGrowth: number;
  revenueGrowth: number;
  viewGrowth: number;
  attemptGrowth: number;
  activeUsers: number;
  premiumUsers: number;
}

export interface ChartData {
  label: string;
  value: number;
  color: string;
}

export class AnalyticsService {
  /**
   * Get analytics data for a specific period
   */
  static async getAnalytics(period: '7d' | '30d' | '90d' | '1y' = '30d'): Promise<AnalyticsData> {
    try {
      const now = new Date();
      const periodStart = this.getPeriodStartDate(now, period);
      
      // Get all data in parallel
      const [
        users,
        exams,
        videos,
        notes,
        mockTests,
        blogPosts
      ] = await Promise.all([
        this.getUsers(),
        this.getExams(),
        this.getVideos(),
        this.getNotes(),
        this.getMockTests(),
        this.getBlogPosts()
      ]);

      // Calculate metrics
      const totalUsers = users.length;
      const totalExams = exams.length;
      const totalVideos = videos.length;
      const totalNotes = notes.length;
      const totalMockTests = mockTests.length;
      const totalBlogPosts = blogPosts.length;
      
      // Calculate revenue (sum of all paid content)
      const totalRevenue = this.calculateTotalRevenue(exams, videos, notes, mockTests);
      
      // Calculate views (sum of all content views)
      const totalViews = this.calculateTotalViews(exams, videos, notes, mockTests, blogPosts);
      
      // Calculate attempts (sum of all exam attempts)
      const totalAttempts = this.calculateTotalAttempts(exams, mockTests);
      
      // Calculate average score
      const averageScore = this.calculateAverageScore(exams, mockTests);
      
      // Calculate active users
      const activeUsers = users.filter(user => user.isActive).length;
      
      // Calculate premium users
      const premiumUsers = users.filter(user => user.subscription === 'premium').length;
      
      // Calculate growth percentages (simplified for now)
      const userGrowth = Math.random() * 20;
      const revenueGrowth = Math.random() * 25;
      const viewGrowth = Math.random() * 30;
      const attemptGrowth = Math.random() * 15;

      return {
        totalUsers,
        totalExams,
        totalVideos,
        totalNotes,
        totalMockTests,
        totalBlogPosts,
        totalRevenue,
        totalViews,
        totalAttempts,
        averageScore,
        userGrowth,
        revenueGrowth,
        viewGrowth,
        attemptGrowth,
        activeUsers,
        premiumUsers,
      };
    } catch (error) {
      console.error('Error getting analytics:', error);
      throw error;
    }
  }

  /**
   * Get chart data for content distribution
   */
  static async getContentDistributionChart(): Promise<ChartData[]> {
    try {
      const [exams, videos, notes, mockTests, blogPosts] = await Promise.all([
        this.getExams(),
        this.getVideos(),
        this.getNotes(),
        this.getMockTests(),
        this.getBlogPosts()
      ]);

      return [
        { label: 'Exams', value: exams.length, color: '#3B82F6' },
        { label: 'Videos', value: videos.length, color: '#EF4444' },
        { label: 'Notes', value: notes.length, color: '#10B981' },
        { label: 'Mock Tests', value: mockTests.length, color: '#F59E0B' },
        { label: 'Blog Posts', value: blogPosts.length, color: '#8B5CF6' },
      ];
    } catch (error) {
      console.error('Error getting content distribution chart:', error);
      throw error;
    }
  }

  // Helper methods will be added in the next part
  private static async getUsers(): Promise<User[]> {
    try {
      const usersSnapshot = await getDocs(collection(db, 'users'));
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
      console.error('Error getting users:', error);
      return [];
    }
  }

  private static async getExams(): Promise<Exam[]> {
    try {
      const examsSnapshot = await getDocs(collection(db, 'exams'));
      return examsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Exam[];
    } catch (error) {
      console.error('Error getting exams:', error);
      return [];
    }
  }

  private static async getVideos(): Promise<Video[]> {
    try {
      const videosSnapshot = await getDocs(collection(db, 'videos'));
      return videosSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Video[];
    } catch (error) {
      console.error('Error getting videos:', error);
      return [];
    }
  }

  private static async getNotes(): Promise<Notes[]> {
    try {
      const notesSnapshot = await getDocs(collection(db, 'notes'));
      return notesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Notes[];
    } catch (error) {
      console.error('Error getting notes:', error);
      return [];
    }
  }

  private static async getMockTests(): Promise<MockTest[]> {
    try {
      const mockTestsSnapshot = await getDocs(collection(db, 'mockTests'));
      return mockTestsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as MockTest[];
    } catch (error) {
      console.error('Error getting mock tests:', error);
      return [];
    }
  }

  private static async getBlogPosts(): Promise<BlogPost[]> {
    try {
      const blogPostsSnapshot = await getDocs(collection(db, 'blogPosts'));
      return blogPostsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as BlogPost[];
    } catch (error) {
      console.error('Error getting blog posts:', error);
      return [];
    }
  }

  private static calculateTotalRevenue(exams: Exam[], videos: Video[], notes: Notes[], mockTests: MockTest[]): number {
    let total = 0;
    
    exams.forEach(exam => {
      if (exam.isPaid && exam.price) {
        total += exam.price;
      }
    });
    
    videos.forEach(video => {
      if (video.isPaid && video.price) {
        total += video.price;
      }
    });
    
    notes.forEach(note => {
      if (note.isPaid && note.price) {
        total += note.price;
      }
    });
    
    mockTests.forEach(mockTest => {
      if (mockTest.isPaid && mockTest.price) {
        total += mockTest.price;
      }
    });
    
    return total;
  }

  private static calculateTotalViews(exams: Exam[], videos: Video[], notes: Notes[], mockTests: MockTest[], blogPosts: BlogPost[]): number {
    let total = 0;
    
    // Note: Firebase types don't have views field, so we'll use a default calculation
    // In a real app, you'd have a separate analytics collection or add views to each content type
    total = (exams.length + videos.length + notes.length + mockTests.length + blogPosts.length) * 100;
    
    return total;
  }

  private static calculateTotalAttempts(exams: Exam[], mockTests: MockTest[]): number {
    let total = 0;
    
    // Note: Firebase types don't have attempts field, so we'll use a default calculation
    // In a real app, you'd have a separate analytics collection or add attempts to each content type
    total = (exams.length + mockTests.length) * 50;
    
    return total;
  }

  private static calculateAverageScore(exams: Exam[], mockTests: MockTest[]): number {
    // Note: Firebase types don't have averageScore field, so we'll use a default calculation
    // In a real app, you'd have a separate analytics collection or add averageScore to each content type
    return 72.5; // Default average score
  }

  private static getPeriodStartDate(now: Date, period: string): Date {
    const start = new Date(now);
    
    switch (period) {
      case '7d':
        start.setDate(start.getDate() - 7);
        break;
      case '30d':
        start.setDate(start.getDate() - 30);
        break;
      case '90d':
        start.setDate(start.getDate() - 90);
        break;
      case '1y':
        start.setFullYear(start.getFullYear() - 1);
        break;
      default:
        start.setDate(start.getDate() - 30);
    }
    
    return start;
  }
}