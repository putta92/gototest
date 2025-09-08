import { 
  collection, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { 
  Exam, 
  Video, 
  Notes, 
  MockTest, 
  BlogPost, 
  Category,
  User
} from '@/types/firebase';

export interface AdminContentItem {
  id: string;
  title: string;
  description: string;
  type: 'exam' | 'video' | 'notes' | 'bundle' | 'notesBundle' | 'mockTest' | 'blog';
  category: string;
  categoryId: string;
  isActive: boolean;
  isPremium: boolean;
  isPaid: boolean;
  price?: number;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  views: number;
  // Type-specific data
  examData?: {
    duration: number;
    passingScore: number;
    totalQuestions: number;
    attempts: number;
  };
  videoData?: {
    duration: number;
    videoUrl: string;
    thumbnailUrl: string;
  };
  notesData?: {
    totalImages: number;
    totalPages: number;
  };
  bundleData?: {
    totalItems: number;
    items: string[];
  };
  blogData?: {
    author: string;
    isPublished: boolean;
    publishedAt?: Date;
    likes: number;
    comments: number;
    readTime: number;
  };
}

export interface AdminDashboardStats {
  totalUsers: number;
  totalExams: number;
  totalVideos: number;
  totalNotes: number;
  totalBundles: number;
  totalMockTests: number;
  totalBlogPosts: number;
  totalRevenue: number;
  totalViews: number;
  activeUsers: number;
}

export class AdminContentService {
  /**
   * Get all content for admin dashboard
   */
  static async getAllContent(): Promise<AdminContentItem[]> {
    try {
      const [exams, videos, notes, mockTests, blogPosts] = await Promise.all([
        this.getExams(),
        this.getVideos(),
        this.getNotes(),
        this.getMockTests(),
        this.getBlogPosts()
      ]);

      console.log('AdminContentService: Content counts:', {
        exams: exams.length,
        videos: videos.length,
        notes: notes.length,
        mockTests: mockTests.length,
        blogPosts: blogPosts.length
      });

      const allContent = [...exams, ...videos, ...notes, ...mockTests, ...blogPosts]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      console.log('AdminContentService: Total content:', allContent.length);
      return allContent;
    } catch (error) {
      console.error('Error getting all content:', error);
      throw error;
    }
  }

  /**
   * Get exams with admin-specific data
   */
  static async getExams(): Promise<AdminContentItem[]> {
    try {
      const examsSnapshot = await getDocs(collection(db, 'exams'));
      const exams: AdminContentItem[] = [];

      for (const docSnapshot of examsSnapshot.docs) {
        const data = docSnapshot.data() as Exam;
        console.log('Exam data for', docSnapshot.id, ':', {
          title: data.title,
          legacyTitle: data.legacyTitle,
          description: data.description,
          legacyDescription: data.legacyDescription,
          categoryId: data.categoryId
        });
        const category = await this.getCategoryById(data.categoryId);
        
        // Get exam attempts count
        const attemptsSnapshot = await getDocs(
          query(collection(db, 'examAttempts'), where('examId', '==', docSnapshot.id))
        );

        // More robust title extraction
        let title = 'Untitled Exam';
        if (data.title?.english) {
          title = data.title.english;
        } else if (data.legacyTitle) {
          title = data.legacyTitle;
        } else if (typeof data.title === 'string') {
          title = data.title;
        } else if (data.title) {
          title = data.title.english || data.title.tamil || 'Untitled Exam';
        }

        // More robust description extraction
        let description = '';
        if (data.description?.english) {
          description = data.description.english;
        } else if (data.legacyDescription) {
          description = data.legacyDescription;
        } else if (typeof data.description === 'string') {
          description = data.description;
        } else if (data.description) {
          description = data.description.english || data.description.tamil || '';
        }

        exams.push({
          id: docSnapshot.id,
          title: title,
          description: description,
          type: 'exam',
          category: category?.name || 'Unknown',
          categoryId: data.categoryId,
          isActive: data.isActive ?? true,
          isPremium: data.isPremium,
          isPaid: data.isPaid || false,
          price: data.price,
          difficulty: data.difficulty,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          createdBy: data.createdBy,
          views: 0, // This would need to be calculated from analytics
          examData: {
            duration: data.duration,
            passingScore: data.passingScore,
            totalQuestions: data.questions?.length || 0,
            attempts: attemptsSnapshot.size
          }
        });
      }

      return exams;
    } catch (error) {
      console.error('Error getting exams:', error);
      return [];
    }
  }

  /**
   * Get videos with admin-specific data
   */
  static async getVideos(): Promise<AdminContentItem[]> {
    try {
      const videosSnapshot = await getDocs(collection(db, 'videos'));
      const videos: AdminContentItem[] = [];

      for (const docSnapshot of videosSnapshot.docs) {
        const data = docSnapshot.data() as Video;
        const category = await this.getCategoryById(data.categoryId);

        videos.push({
          id: docSnapshot.id,
          title: data.title?.english || data.legacyTitle || 'Untitled Video',
          description: data.description?.english || data.legacyDescription || '',
          type: 'video',
          category: category?.name || 'Unknown',
          categoryId: data.categoryId,
          isActive: data.isActive ?? true,
          isPremium: data.isPremium,
          isPaid: data.isPaid || false,
          price: data.price,
          difficulty: data.difficulty,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          createdBy: data.createdBy,
          views: 0, // This would need to be calculated from analytics
          videoData: {
            duration: data.duration,
            videoUrl: data.videoUrl,
            thumbnailUrl: data.thumbnailUrl
          }
        });
      }

      return videos;
    } catch (error) {
      console.error('Error getting videos:', error);
      return [];
    }
  }

  /**
   * Get notes with admin-specific data
   */
  static async getNotes(): Promise<AdminContentItem[]> {
    try {
      const notesSnapshot = await getDocs(collection(db, 'notes'));
      const notes: AdminContentItem[] = [];

      for (const docSnapshot of notesSnapshot.docs) {
        const data = docSnapshot.data() as Notes;
        console.log('Notes data for', docSnapshot.id, ':', {
          title: data.title,
          legacyTitle: data.legacyTitle,
          description: data.description,
          legacyDescription: data.legacyDescription,
          categoryId: data.categoryId
        });
        const category = await this.getCategoryById(data.categoryId);

        // More robust title extraction
        let title = 'Untitled Notes';
        if (data.title?.english) {
          title = data.title.english;
        } else if (data.legacyTitle) {
          title = data.legacyTitle;
        } else if (typeof data.title === 'string') {
          title = data.title;
        } else if (data.title) {
          title = data.title.english || data.title.tamil || 'Untitled Notes';
        }

        // More robust description extraction
        let description = '';
        if (data.description?.english) {
          description = data.description.english;
        } else if (data.legacyDescription) {
          description = data.legacyDescription;
        } else if (typeof data.description === 'string') {
          description = data.description;
        } else if (data.description) {
          description = data.description.english || data.description.tamil || '';
        }

        notes.push({
          id: docSnapshot.id,
          title: title,
          description: description,
          type: 'notes',
          category: category?.name || 'Unknown',
          categoryId: data.categoryId,
          isActive: data.isActive ?? true,
          isPremium: data.isPremium,
          isPaid: data.isPaid || false,
          price: data.price,
          difficulty: data.difficulty,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          createdBy: data.createdBy,
          views: 0, // This would need to be calculated from analytics
          notesData: {
            totalImages: data.images?.length || 0,
            totalPages: data.images?.length || 0
          }
        });
      }

      return notes;
    } catch (error) {
      console.error('Error getting notes:', error);
      return [];
    }
  }

  /**
   * Get mock tests with admin-specific data
   */
  static async getMockTests(): Promise<AdminContentItem[]> {
    try {
      const mockTestsSnapshot = await getDocs(collection(db, 'mockTests'));
      const mockTests: AdminContentItem[] = [];

      for (const docSnapshot of mockTestsSnapshot.docs) {
        const data = docSnapshot.data() as MockTest;
        const category = await this.getCategoryById(data.categoryId);

        // Get mock test attempts count
        const attemptsSnapshot = await getDocs(
          query(collection(db, 'mockTestAttempts'), where('mockTestId', '==', docSnapshot.id))
        );

        mockTests.push({
          id: docSnapshot.id,
          title: data.title?.english || data.legacyTitle || 'Untitled Mock Test',
          description: data.description?.english || data.legacyDescription || '',
          type: 'mockTest',
          category: category?.name || 'Unknown',
          categoryId: data.categoryId,
          isActive: data.isActive ?? true,
          isPremium: data.isPremium,
          isPaid: data.isPaid || false,
          price: data.price,
          difficulty: data.difficulty,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          createdBy: data.createdBy,
          views: 0, // This would need to be calculated from analytics
          examData: {
            duration: data.duration,
            passingScore: data.passingScore || 0,
            totalQuestions: data.questions?.length || 0,
            attempts: attemptsSnapshot.size
          }
        });
      }

      return mockTests;
    } catch (error) {
      console.error('Error getting mock tests:', error);
      return [];
    }
  }

  /**
   * Get blog posts with admin-specific data
   */
  static async getBlogPosts(): Promise<AdminContentItem[]> {
    try {
      const blogPostsSnapshot = await getDocs(collection(db, 'blogPosts'));
      const blogPosts: AdminContentItem[] = [];

      for (const docSnapshot of blogPostsSnapshot.docs) {
        const data = docSnapshot.data() as BlogPost;

        blogPosts.push({
          id: docSnapshot.id,
          title: data.title,
          description: data.excerpt,
          type: 'blog',
          category: data.category,
          categoryId: data.categoryId || '',
          isActive: data.isPublished,
          isPremium: data.isFeatured,
          isPaid: false,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          createdBy: data.author,
          views: 0, // This would need to be calculated from analytics
          blogData: {
            author: data.author,
            isPublished: data.isPublished,
            publishedAt: data.publishedAt?.toDate ? data.publishedAt.toDate() : undefined,
            likes: data.likes || 0,
            comments: data.comments || 0,
            readTime: data.readTime || 0
          }
        });
      }

      return blogPosts;
    } catch (error) {
      console.error('Error getting blog posts:', error);
      return [];
    }
  }

  /**
   * Get dashboard statistics
   */
  static async getDashboardStats(): Promise<AdminDashboardStats> {
    try {
      const [
        usersSnapshot,
        examsSnapshot,
        videosSnapshot,
        notesSnapshot,
        mockTestsSnapshot,
        blogPostsSnapshot
      ] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'exams')),
        getDocs(collection(db, 'videos')),
        getDocs(collection(db, 'notes')),
        getDocs(collection(db, 'mockTests')),
        getDocs(collection(db, 'blogPosts'))
      ]);

      // Calculate revenue from paid content
      let totalRevenue = 0;
      
      // This would need to be calculated from actual purchase records
      // For now, we'll estimate based on paid content
      const paidExams = examsSnapshot.docs.filter(doc => doc.data().isPaid);
      const paidVideos = videosSnapshot.docs.filter(doc => doc.data().isPaid);
      const paidNotes = notesSnapshot.docs.filter(doc => doc.data().isPaid);
      
      totalRevenue = (paidExams.length * 100) + (paidVideos.length * 50) + (paidNotes.length * 25);

      return {
        totalUsers: usersSnapshot.size,
        totalExams: examsSnapshot.size,
        totalVideos: videosSnapshot.size,
        totalNotes: notesSnapshot.size,
        totalBundles: 0, // Would need to get from bundles collection
        totalMockTests: mockTestsSnapshot.size,
        totalBlogPosts: blogPostsSnapshot.size,
        totalRevenue,
        totalViews: 0, // Would need to be calculated from analytics
        activeUsers: usersSnapshot.docs.filter(doc => doc.data().isActive).length
      };
    } catch (error) {
      console.error('Error getting dashboard stats:', error);
      throw error;
    }
  }

  /**
   * Get category by ID
   */
  static async getCategoryById(categoryId: string): Promise<Category | null> {
    try {
      console.log('Looking up category:', categoryId);
      const categoryDoc = await getDoc(doc(db, 'categories', categoryId));
      if (categoryDoc.exists()) {
        const categoryData = { id: categoryDoc.id, ...categoryDoc.data() } as Category;
        console.log('Found category:', categoryData);
        return categoryData;
      }
      console.log('Category not found:', categoryId);
      return null;
    } catch (error) {
      console.error('Error getting category:', error);
      return null;
    }
  }

  /**
   * Get all categories
   */
  static async getAllCategories(): Promise<Category[]> {
    try {
      const categoriesSnapshot = await getDocs(collection(db, 'categories'));
      return categoriesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Category));
    } catch (error) {
      console.error('Error getting categories:', error);
      return [];
    }
  }

  /**
   * Get all users for admin management
   */
  static async getAllUsers(): Promise<User[]> {
    try {
      const usersSnapshot = await getDocs(collection(db, 'users'));
      return usersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as User));
    } catch (error) {
      console.error('Error getting users:', error);
      return [];
    }
  }

  /**
   * Update content status (active/inactive)
   */
  static async updateContentStatus(
    contentType: 'exam' | 'video' | 'notes' | 'mockTest' | 'blog',
    contentId: string,
    isActive: boolean
  ): Promise<void> {
    try {
      const contentRef = doc(db, contentType === 'mockTest' ? 'mockTests' : `${contentType}s`, contentId);
      await updateDoc(contentRef, {
        isActive,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating content status:', error);
      throw error;
    }
  }

  /**
   * Delete content
   */
  static async deleteContent(
    contentType: 'exam' | 'video' | 'notes' | 'mockTest' | 'blog',
    contentId: string
  ): Promise<void> {
    try {
      const contentRef = doc(db, contentType === 'mockTest' ? 'mockTests' : `${contentType}s`, contentId);
      await deleteDoc(contentRef);
    } catch (error) {
      console.error('Error deleting content:', error);
      throw error;
    }
  }
}

