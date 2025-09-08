import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  startAfter,
  DocumentSnapshot
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { 
  Category, 
  Exam, 
  Video, 
  Notes, 
  BlogPost, 
  ExamAttempt, 
  ContentAccess, 
  Bookmark 
} from '@/types/firebase';

export class FirestoreService {
  // Generic CRUD operations
  static async create<T>(collectionName: string, data: Omit<T, 'id'>): Promise<string> {
    try {
      console.log(`Creating document in ${collectionName}:`, data);
      const docRef = await addDoc(collection(db, collectionName), data);
      console.log(`Document created with ID: ${docRef.id}`);
      return docRef.id;
    } catch (error) {
      console.error(`Error creating document in ${collectionName}:`, error);
      throw error;
    }
  }
  
  static async get<T>(collectionName: string, docId: string): Promise<T | null> {
    try {
      const docRef = doc(db, collectionName, docId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as T;
      }
      return null;
    } catch (error) {
      console.error(`Error getting document from ${collectionName}:`, error);
      throw error;
    }
  }
  
  static async getAll<T>(collectionName: string): Promise<T[]> {
    try {
      const querySnapshot = await getDocs(collection(db, collectionName));
      const documents: T[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        documents.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt ? new Date(data.updatedAt) : undefined
        } as T);
      });
      
      return documents;
    } catch (error) {
      console.error(`Error getting all documents from ${collectionName}:`, error);
      throw error;
    }
  }
  
  static async update(collectionName: string, docId: string, data: Partial<any>): Promise<void> {
    try {
      const docRef = doc(db, collectionName, docId);
      await updateDoc(docRef, data);
    } catch (error) {
      console.error(`Error updating document in ${collectionName}:`, error);
      throw error;
    }
  }
  
  static async delete(collectionName: string, docId: string): Promise<void> {
    try {
      const docRef = doc(db, collectionName, docId);
      await deleteDoc(docRef);
    } catch (error) {
      console.error(`Error deleting document from ${collectionName}:`, error);
      throw error;
    }
  }
  
  // Categories
  static async getCategories(): Promise<Category[]> {
    try {
      const q = query(collection(db, 'categories'), where('isActive', '==', true));
      const querySnapshot = await getDocs(q);
      const categories = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
      return categories.sort((a, b) => a.name.localeCompare(b.name));
    } catch (error) {
      console.error('Error getting categories:', error);
      // Return empty array instead of throwing error to prevent app crash
      return [];
    }
  }
  
  // Exams
  static async getExamsByCategory(categoryId: string): Promise<Exam[]> {
    try {
      const q = query(
        collection(db, 'exams'), 
        where('categoryId', '==', categoryId)
      );
      const querySnapshot = await getDocs(q);
      const exams = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Exam));
      return exams.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      console.error('Error getting exams by category:', error);
      return [];
    }
  }
  
  // Exam Attempts
  static async createExamAttempt(attempt: Omit<ExamAttempt, 'id'>): Promise<string> {
    return this.create<ExamAttempt>('examAttempts', attempt);
  }
  
  static async getUserExamAttempts(userId: string): Promise<ExamAttempt[]> {
    try {
      if (!userId) {
        console.warn('getUserExamAttempts called with undefined userId');
        return [];
      }
      
      const q = query(
        collection(db, 'examAttempts'),
        where('userId', '==', userId)
      );
      const querySnapshot = await getDocs(q);
      const attempts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ExamAttempt));
      return attempts.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
    } catch (error) {
      console.error('Error getting user exam attempts:', error);
      return [];
    }
  }
  
  // Content Access
  static async trackContentAccess(access: Omit<ContentAccess, 'id'>): Promise<void> {
    try {
      await this.create<ContentAccess>('contentAccess', access);
    } catch (error) {
      console.error('Error tracking content access:', error);
      // Don't throw error for tracking failures
    }
  }
  
  // Bookmarks
  static async createBookmark(bookmark: Omit<Bookmark, 'id'>): Promise<string> {
    return this.create<Bookmark>('bookmarks', bookmark);
  }
  
  static async getUserBookmarks(userId: string): Promise<Bookmark[]> {
    try {
      if (!userId) {
        return [];
      }
      
      const q = query(
        collection(db, 'bookmarks'),
        where('userId', '==', userId)
      );
      const querySnapshot = await getDocs(q);
      const bookmarks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bookmark));
      return bookmarks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      console.error('Error getting user bookmarks:', error);
      return [];
    }
  }
  
  static async removeBookmark(userId: string, contentId: string): Promise<void> {
    try {
      const q = query(
        collection(db, 'bookmarks'),
        where('userId', '==', userId),
        where('contentId', '==', contentId)
      );
      const querySnapshot = await getDocs(q);
      querySnapshot.docs.forEach(async (doc) => {
        await deleteDoc(doc.ref);
      });
    } catch (error) {
      console.error('Error removing bookmark:', error);
      // Don't throw error for bookmark removal failures
    }
  }
}