import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, orderBy, getDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';

export interface BundleContent {
  id: string;
  type: 'exam' | 'video' | 'pdf' | 'mocktest';
  title: string;
  description?: string;
  isPaid: boolean;
  price?: number;
  isBundleOnly: boolean;
  createdAt: Date;
}

export interface Bundle {
  id: string;
  title: string;
  description: string;
  price: number;
  uniqueUrl: string;
  contents: BundleContent[];
  assignedStudents: string[]; // Array of student IDs
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string; // Admin/Teacher ID
}

export interface BundleAssignment {
  id: string;
  bundleId: string;
  studentId: string;
  assignedAt: Date;
  expiresAt?: Date;
  isActive: boolean;
}

export class BundleService {
  // Get all bundles
  static async getAllBundles(): Promise<Bundle[]> {
    try {
      const bundlesRef = collection(db, 'bundles');
      const querySnapshot = await getDocs(bundlesRef);
      
      const bundles: Bundle[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        bundles.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
        } as Bundle);
      });

      return bundles.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error) {
      console.error('Error getting bundles:', error);
      throw error;
    }
  }

  // Get bundle by ID
  static async getBundleById(id: string): Promise<Bundle | null> {
    try {
      const bundleRef = doc(db, 'bundles', id);
      const bundleDoc = await getDoc(bundleRef);
      
      if (bundleDoc.exists()) {
        const data = bundleDoc.data();
        return {
          id: bundleDoc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
        } as Bundle;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting bundle by ID:', error);
      throw error;
    }
  }

  // Create new bundle
  static async createBundle(bundleData: Omit<Bundle, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'bundles'), {
        ...bundleData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating bundle:', error);
      throw error;
    }
  }

  // Update bundle
  static async updateBundle(id: string, bundleData: Partial<Bundle>): Promise<void> {
    try {
      const bundleRef = doc(db, 'bundles', id);
      await updateDoc(bundleRef, {
        ...bundleData,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating bundle:', error);
      throw error;
    }
  }

  // Delete bundle
  static async deleteBundle(id: string): Promise<void> {
    try {
      const bundleRef = doc(db, 'bundles', id);
      await deleteDoc(bundleRef);
    } catch (error) {
      console.error('Error deleting bundle:', error);
      throw error;
    }
  }

  // Assign bundle to student
  static async assignBundleToStudent(bundleId: string, studentId: string, expiresAt?: Date): Promise<string> {
    try {
      const assignmentData = {
        bundleId,
        studentId,
        assignedAt: new Date(),
        expiresAt,
        isActive: true
      };

      const docRef = await addDoc(collection(db, 'bundleAssignments'), assignmentData);
      
      // Update bundle's assigned students list
      const bundle = await this.getBundleById(bundleId);
      if (bundle && !bundle.assignedStudents.includes(studentId)) {
        await this.updateBundle(bundleId, {
          assignedStudents: [...bundle.assignedStudents, studentId]
        });
      }

      return docRef.id;
    } catch (error) {
      console.error('Error assigning bundle to student:', error);
      throw error;
    }
  }

  // Get bundle assignments for a student
  static async getStudentBundleAssignments(studentId: string): Promise<BundleAssignment[]> {
    try {
      const assignmentsRef = collection(db, 'bundleAssignments');
      const q = query(assignmentsRef, where('studentId', '==', studentId), where('isActive', '==', true));
      const querySnapshot = await getDocs(q);
      
      const assignments: BundleAssignment[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        assignments.push({
          id: doc.id,
          ...data,
          assignedAt: data.assignedAt?.toDate ? data.assignedAt.toDate() : new Date(data.assignedAt),
          expiresAt: data.expiresAt?.toDate ? data.expiresAt.toDate() : new Date(data.expiresAt)
        } as BundleAssignment);
      });

      return assignments;
    } catch (error) {
      console.error('Error getting student bundle assignments:', error);
      throw error;
    }
  }

  // Get available content for bundles (exams, videos, PDFs, mock tests)
  static async getAvailableContent(): Promise<BundleContent[]> {
    try {
      const content: BundleContent[] = [];

      // Get exams
      const examsRef = collection(db, 'exams');
      const examsSnapshot = await getDocs(examsRef);
      examsSnapshot.forEach((doc) => {
        const data = doc.data();
        content.push({
          id: doc.id,
          type: 'exam',
          title: data.title,
          description: data.description,
          isPaid: data.isPaid || false,
          price: data.price || 0,
          isBundleOnly: data.isBundleOnly || false,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt)
        });
      });

      // Get mock tests
      try {
        const mockTestsRef = collection(db, 'mockTests');
        const mockTestsSnapshot = await getDocs(mockTestsRef);
        mockTestsSnapshot.forEach((doc) => {
          const data = doc.data();
          content.push({
            id: doc.id,
            type: 'mocktest',
            title: data.title,
            description: data.description,
            isPaid: data.isPaid || false,
            price: data.price || 0,
            isBundleOnly: data.isBundleOnly || false,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt)
          });
        });
      } catch (error) {
        console.log('Mock tests collection not found, skipping...');
      }

      // Get videos (if you have a videos collection)
      try {
        const videosRef = collection(db, 'videos');
        const videosSnapshot = await getDocs(videosRef);
        videosSnapshot.forEach((doc) => {
          const data = doc.data();
          content.push({
            id: doc.id,
            type: 'video',
            title: data.title,
            description: data.description,
            isPaid: data.isPaid || false,
            price: data.price || 0,
            isBundleOnly: data.isBundleOnly || false,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt)
          });
        });
      } catch (error) {
        console.log('Videos collection not found, skipping...');
      }

      // Get PDFs (if you have a pdfs collection)
      try {
        const pdfsRef = collection(db, 'pdfs');
        const pdfsSnapshot = await getDocs(pdfsRef);
        pdfsSnapshot.forEach((doc) => {
          const data = doc.data();
          content.push({
            id: doc.id,
            type: 'pdf',
            title: data.title,
            description: data.description,
            isPaid: data.isPaid || false,
            price: data.price || 0,
            isBundleOnly: data.isBundleOnly || false,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt)
          });
        });
      } catch (error) {
        console.log('PDFs collection not found, skipping...');
      }

      return content.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error) {
      console.error('Error getting available content:', error);
      throw error;
    }
  }

  // Generate unique URL for bundle
  static generateUniqueUrl(title: string): string {
    const timestamp = Date.now();
    const sanitizedTitle = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 30);
    return `${sanitizedTitle}-${timestamp}`;
  }

  // Check if content is available for bundle
  static isContentAvailableForBundle(content: BundleContent, bundleContents: BundleContent[]): boolean {
    // If content is bundle-only, it should only appear in bundles
    if (content.isBundleOnly) {
      return true;
    }
    
    // If content is not bundle-only, it can be added to bundles
    return true;
  }
}




