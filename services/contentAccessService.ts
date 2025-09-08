import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy 
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { ContentAssignmentService } from './contentAssignmentService';
import { Exam, Video, Notes, ContentAssignment, User } from '@/types/firebase';

export class ContentAccessService {
  
  /**
   * Check if a user has access to specific content
   */
  static async checkContentAccess(
    userId: string, 
    contentId: string, 
    contentType: 'exam' | 'video' | 'pdf' | 'bundle',
    userRole: string
  ): Promise<{
    hasAccess: boolean;
    reason: 'free' | 'assigned' | 'admin' | 'denied';
    assignment?: ContentAssignment;
    expiryDate?: Date;
  }> {
    try {
      // Admins and teachers have access to all content
      if (userRole === 'admin' || userRole === 'superadmin' || userRole === 'teacher') {
        return {
          hasAccess: true,
          reason: 'admin'
        };
      }

      // Get the content details
      const content = await this.getContentById(contentId, contentType as 'exam' | 'video' | 'notes' | 'bundle');
      if (!content) {
        return {
          hasAccess: false,
          reason: 'denied'
        };
      }

      // Check if content is free
      if (!content.isPaid) {
        return {
          hasAccess: true,
          reason: 'free'
        };
      }

      // For paid content, check if user has assignment
      const assignment = await ContentAssignmentService.checkContentAccess(userId, contentId);
      
      if (assignment && assignment.isActive) {
        // Check if assignment hasn't expired
        if (assignment.expiryDate > new Date()) {
          return {
            hasAccess: true,
            reason: 'assigned',
            assignment,
            expiryDate: assignment.expiryDate
          };
        }
      }

      return {
        hasAccess: false,
        reason: 'denied'
      };

    } catch (error) {
      console.error('Error checking content access:', error);
      return {
        hasAccess: false,
        reason: 'denied'
      };
    }
  }

  /**
   * Get content by ID and type
   */
  private static async getContentById(
    contentId: string, 
    contentType: 'exam' | 'video' | 'notes' | 'bundle'
  ): Promise<Exam | Video | Notes | any | null> {
    try {
      const collectionName = contentType === 'exam' ? 'exams' : 
                            contentType === 'video' ? 'videos' : 
                            contentType === 'notes' ? 'notes' : 'bundles';
      
      const docRef = doc(db, collectionName, contentId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt ? new Date(data.updatedAt) : undefined
        } as Exam | Video | Notes | any;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting content by ID:', error);
      return null;
    }
  }

  /**
   * Get all accessible content for a user
   */
  static async getAccessibleContent(
    userId: string, 
    userRole: string,
    contentType?: 'exam' | 'video' | 'notes' | 'bundle'
  ): Promise<{
    exams: Exam[];
    videos: Video[];
    notes: Notes[];
    bundles: any[];
  }> {
    try {
      const result = {
        exams: [] as Exam[],
        videos: [] as Video[],
        notes: [] as Notes[],
        bundles: [] as any[]
      };

      // Admin and teachers get all content
      if (userRole === 'admin' || userRole === 'superadmin' || userRole === 'teacher') {
        if (!contentType || contentType === 'exam') {
          result.exams = await this.getAllContent('exams') as Exam[];
        }
        if (!contentType || contentType === 'video') {
          result.videos = await this.getAllContent('videos') as Video[];
        }
        if (!contentType || contentType === 'notes') {
          result.notes = await this.getAllContent('notes') as Notes[];
        }
        if (!contentType || contentType === 'bundle') {
          result.bundles = await this.getAllContent('bundles') as any[];
        }
        return result;
      }

      // For students, get free content + assigned content
      if (!contentType || contentType === 'exam') {
        result.exams = await this.getStudentAccessibleContent(userId, 'exams') as Exam[];
      }
      if (!contentType || contentType === 'video') {
        result.videos = await this.getStudentAccessibleContent(userId, 'videos') as Video[];
      }
              if (!contentType || contentType === 'notes') {
        result.notes = await this.getStudentAccessibleContent(userId, 'notes') as Notes[];
      }
      if (!contentType || contentType === 'bundle') {
        result.bundles = await this.getStudentAccessibleContent(userId, 'bundles') as any[];
      }

      return result;
    } catch (error) {
      console.error('Error getting accessible content:', error);
      return {
        exams: [],
        videos: [],
        notes: [],
        bundles: []
      };
    }
  }

  /**
   * Get all content from a collection
   */
  private static async getAllContent(collectionName: string): Promise<any[]> {
    try {
      const querySnapshot = await getDocs(collection(db, collectionName));
      const content: any[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        content.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt ? new Date(data.updatedAt) : undefined
        });
      });
      
      return content;
    } catch (error) {
      console.error(`Error getting all content from ${collectionName}:`, error);
      return [];
    }
  }

  /**
   * Get content accessible to a specific student
   */
  private static async getStudentAccessibleContent(
    userId: string, 
    collectionName: string
  ): Promise<any[]> {
    try {
      // Get all content
      const allContent = await this.getAllContent(collectionName);
      
      // Get user's assignments
      const assignments = await ContentAssignmentService.getStudentAssignments(userId);
      const activeAssignments = assignments.filter(a => 
        a.isActive && 
        a.expiryDate > new Date() &&
        a.contentType === collectionName.slice(0, -1) // Remove 's' from collection name
      );
      
      const assignedContentIds = new Set(activeAssignments.map(a => a.contentId));
      
      // Filter content: free content + assigned content
      const accessibleContent = allContent.filter(content => {
        // Always allow free content
        if (!content.isPaid) {
          return true;
        }
        
        // Allow assigned paid content
        return assignedContentIds.has(content.id);
      });
      
      return accessibleContent;
    } catch (error) {
      console.error(`Error getting student accessible content from ${collectionName}:`, error);
      return [];
    }
  }

  /**
   * Check if user can access a specific feature
   */
  static checkFeatureAccess(
    userRole: string, 
    feature: string
  ): boolean {
    const permissions = {
      'superadmin': [
        'view_all_content',
        'create_content',
        'edit_content',
        'delete_content',
        'manage_users',
        'create_users',
        'delete_users',
        'assign_content',
        'manage_blog',
        'view_analytics',
        'system_settings'
      ],
      'admin': [
        'view_all_content',
        'create_content',
        'edit_content',
        'delete_content',
        'manage_users',
        'create_users',
        'delete_users',
        'assign_content',
        'manage_blog',
        'view_analytics'
      ],
      'teacher': [
        'view_all_content',
        'create_content',
        'edit_content',
        'delete_content',
        'view_analytics'
      ],
      'student': [
        'view_accessible_content',
        'take_exams',
        'view_personal_analytics',
        'bookmark_content'
      ]
    };

    return permissions[userRole as keyof typeof permissions]?.includes(feature) || false;
  }

  /**
   * Filter content based on user role and permissions
   */
  static filterContentByRole<T extends { id: string; isPaid?: boolean }>(
    content: T[],
    userRole: string,
    userId?: string,
    assignments?: ContentAssignment[]
  ): T[] {
    // Admin and teachers see all content
    if (userRole === 'admin' || userRole === 'superadmin' || userRole === 'teacher') {
      return content;
    }

    // Students only see free content + assigned content
    if (userRole === 'student' && userId && assignments) {
      const activeAssignments = assignments.filter(a => 
        a.isActive && 
        a.expiryDate > new Date() &&
        a.studentId === userId
      );
      
      const assignedContentIds = new Set(activeAssignments.map(a => a.contentId));
      
      return content.filter(item => {
        // Always allow free content
        if (!item.isPaid) {
          return true;
        }
        
        // Allow assigned paid content
        return assignedContentIds.has(item.id);
      });
    }

    // Default: only free content
    return content.filter(item => !item.isPaid);
  }

  /**
   * Get content access summary for a user
   */
  static async getContentAccessSummary(userId: string, userRole: string): Promise<{
    totalContent: number;
    accessibleContent: number;
    freeContent: number;
    assignedContent: number;
    expiredAssignments: number;
  }> {
    try {
      if (userRole === 'admin' || userRole === 'superadmin' || userRole === 'teacher') {
        const accessible = await this.getAccessibleContent(userId, userRole);
        const total = accessible.exams.length + accessible.videos.length + accessible.notes.length;
        
        return {
          totalContent: total,
          accessibleContent: total,
          freeContent: 0,
          assignedContent: 0,
          expiredAssignments: 0
        };
      }

      // For students
      const [accessible, assignments] = await Promise.all([
        this.getAccessibleContent(userId, userRole),
        ContentAssignmentService.getStudentAssignments(userId)
      ]);

      const totalAccessible = accessible.exams.length + accessible.videos.length + accessible.notes.length;
      const activeAssignments = assignments.filter(a => a.isActive && a.expiryDate > new Date());
      const expiredAssignments = assignments.filter(a => a.expiryDate <= new Date());

      // Count free content
      const freeExams = accessible.exams.filter(e => !e.isPaid).length;
      const freeVideos = accessible.videos.filter(v => !v.isPaid).length;
      const freeNotes = accessible.notes.filter(p => !p.isPaid).length;
              const freeContent = freeExams + freeVideos + freeNotes;

      return {
        totalContent: totalAccessible,
        accessibleContent: totalAccessible,
        freeContent,
        assignedContent: activeAssignments.length,
        expiredAssignments: expiredAssignments.length
      };
    } catch (error) {
      console.error('Error getting content access summary:', error);
      return {
        totalContent: 0,
        accessibleContent: 0,
        freeContent: 0,
        assignedContent: 0,
        expiredAssignments: 0
      };
    }
  }
}