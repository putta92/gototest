import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  where, 
  orderBy 
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { ContentAssignment, User, Exam, Video, Notes } from '@/types/firebase';
import { FirestoreService } from './firestoreService';
import { SimpleAnalyticsService } from './simpleAnalyticsService';

export class ContentAssignmentService {
  
  static async assignContentToStudents(
    contentId: string,
    contentType: 'exam' | 'video' | 'notes' | 'bundle' | 'notesBundle',
    contentTitle: string,
    studentIds: string[],
    expiryDate: Date,
    assignedBy: string
  ): Promise<string[]> {
    try {
      const assignmentIds: string[] = [];
      
      // Get student details
      const students = await Promise.all(
        studentIds.map(id => FirestoreService.get<User>('users', id))
      );
      
      // Create assignments for each student
      for (let i = 0; i < students.length; i++) {
        const student = students[i];
        if (student && student.role === 'student') {
          const assignment: Omit<ContentAssignment, 'id'> = {
            contentId,
            contentType,
            contentTitle,
            studentId: student.id,
            studentName: student.displayName,
            studentEmail: student.email,
            assignedBy,
            assignedAt: new Date(),
            expiryDate,
            isActive: true,
            accessCount: 0
          };
          
          const assignmentId = await FirestoreService.create<ContentAssignment>('contentAssignments', assignment);
          assignmentIds.push(assignmentId);
          
          // Record analytics for the purchase/assignment
          try {
            await SimpleAnalyticsService.recordPurchase(
              contentType,
              contentId,
              contentTitle,
              student.id,
              student.email,
              student.role,
              // For now, we'll use a default price of 0 since assignments are free
              // In the future, this could be based on actual pricing
              0
            );
          } catch (error) {
            console.error('Error recording analytics for assignment:', error);
          }
        }
      }
      
      return assignmentIds;
    } catch (error) {
      console.error('Error assigning content:', error);
      throw error;
    }
  }
  
  static async assignGroupToStudent(
    groupId: string,
    studentId: string,
    expiryDate?: Date
  ): Promise<string> {
    try {
      // Get student details
      const student = await FirestoreService.get<User>('users', studentId);
      if (!student || student.role !== 'student') {
        throw new Error('Invalid student ID');
      }

      // Get group details
      const group = await FirestoreService.get<any>('groups', groupId);
      if (!group) {
        throw new Error('Invalid group ID');
      }

      // Create group assignment
      const assignment: any = {
        groupId,
        groupName: group.name,
        studentId: student.id,
        studentName: student.displayName,
        studentEmail: student.email,
        assignedBy: 'admin', // This could be made dynamic
        assignedAt: new Date(),
        expiryDate: expiryDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // Default 1 year
        isActive: true,
        accessCount: 0
      };
      
      const assignmentId = await FirestoreService.create('groupAssignments', assignment);
      
      // Record analytics for the group assignment
      try {
        await SimpleAnalyticsService.recordPurchase(
          'notes',
          groupId,
          group.name,
          student.id,
          student.email,
          student.role,
          0 // Free assignment
        );
      } catch (error) {
        console.error('Error recording analytics for group assignment:', error);
      }
      
      return assignmentId;
    } catch (error) {
      console.error('Error assigning group to student:', error);
      throw error;
    }
  }

  static async getStudentAssignments(studentId: string): Promise<ContentAssignment[]> {
    try {
      const q = query(
        collection(db, 'contentAssignments'),
        where('studentId', '==', studentId),
        where('isActive', '==', true),
        orderBy('assignedAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const assignments: ContentAssignment[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        assignments.push({
          ...data,
          id: doc.id,
          assignedAt: data.assignedAt?.toDate ? data.assignedAt.toDate() : new Date(data.assignedAt),
          expiryDate: data.expiryDate?.toDate ? data.expiryDate.toDate() : new Date(data.expiryDate),
          lastAccessedAt: data.lastAccessedAt?.toDate ? data.lastAccessedAt.toDate() : data.lastAccessedAt
        } as ContentAssignment);
      });
      
      return assignments;
    } catch (error) {
      console.error('Error getting student assignments:', error);
      return [];
    }
  }
  
  static async getAllAssignments(): Promise<ContentAssignment[]> {
    try {
      const q = query(
        collection(db, 'contentAssignments'),
        orderBy('assignedAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const assignments: ContentAssignment[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        assignments.push({
          ...data,
          id: doc.id,
          assignedAt: data.assignedAt?.toDate ? data.assignedAt.toDate() : new Date(data.assignedAt),
          expiryDate: data.expiryDate?.toDate ? data.expiryDate.toDate() : new Date(data.expiryDate),
          lastAccessedAt: data.lastAccessedAt?.toDate ? data.lastAccessedAt.toDate() : data.lastAccessedAt
        } as ContentAssignment);
      });
      
      return assignments;
    } catch (error) {
      console.error('Error getting all assignments:', error);
      return [];
    }
  }
  
  static async getPaidContent(): Promise<{
    exams: Exam[];
    videos: Video[];
    notes: Notes[];
    bundles: any[];
  }> {
    try {
      // Get all collections and filter for paid content
      const [examsSnapshot, videosSnapshot, notesSnapshot, bundlesSnapshot] = await Promise.all([
        getDocs(collection(db, 'exams')),
        getDocs(collection(db, 'videos')),
        getDocs(collection(db, 'notes')),
        getDocs(collection(db, 'bundles'))
      ]);
      
      const exams: Exam[] = [];
      const videos: Video[] = [];
      const notes: Notes[] = [];
      const bundles: any[] = [];
      
      examsSnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.isPaid) {
          exams.push({
            ...data,
            id: doc.id,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
            updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
          } as Exam);
        }
      });
      
      videosSnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.isPaid) {
          videos.push({
            ...data,
            id: doc.id,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt)
          } as Video);
        }
      });
      
      notesSnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.isPaid) {
          notes.push({
            ...data,
            id: doc.id,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt)
          } as Notes);
        }
      });
      
      bundlesSnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.isPaid || data.price > 0) {
          bundles.push({
            ...data,
            id: doc.id,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt)
          });
        }
      });
      
      return { exams, videos, notes, bundles };
    } catch (error) {
      console.error('Error getting paid content:', error);
      return { exams: [], videos: [], notes: [], bundles: [] };
    }
  }
  
  static async revokeAssignment(assignmentId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'contentAssignments', assignmentId), {
        isActive: false,
        revokedAt: new Date()
      });
    } catch (error) {
      console.error('Error revoking assignment:', error);
      throw error;
    }
  }
  
  static async trackContentAccess(assignmentId: string): Promise<void> {
    try {
      const assignmentRef = doc(db, 'contentAssignments', assignmentId);
      await updateDoc(assignmentRef, {
        lastAccessedAt: new Date(),
        accessCount: (await FirestoreService.get('contentAssignments', assignmentId))?.accessCount + 1 || 1
      });
    } catch (error) {
      console.error('Error tracking content access:', error);
      // Don't throw error for tracking failures
    }
  }
  
  static async checkContentAccess(studentId: string, contentId: string): Promise<ContentAssignment | null> {
    try {
      const q = query(
        collection(db, 'contentAssignments'),
        where('studentId', '==', studentId),
        where('contentId', '==', contentId),
        where('isActive', '==', true)
      );
      
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        return null;
      }
      
      const doc = querySnapshot.docs[0];
      const data = doc.data();
      const assignment = {
        ...data,
        id: doc.id,
        assignedAt: data.assignedAt?.toDate ? data.assignedAt.toDate() : new Date(data.assignedAt),
        expiryDate: data.expiryDate?.toDate ? data.expiryDate.toDate() : new Date(data.expiryDate),
        lastAccessedAt: data.lastAccessedAt?.toDate ? data.lastAccessedAt.toDate() : data.lastAccessedAt
      } as ContentAssignment;
      
      // Check if assignment has expired
      if (assignment.expiryDate < new Date()) {
        await this.revokeAssignment(assignment.id);
        return null;
      }
      
      return assignment;
    } catch (error) {
      console.error('Error checking content access:', error);
      return null;
    }
  }
}