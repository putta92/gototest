import { db } from '@/config/firebase';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where, orderBy } from 'firebase/firestore';
import { Exam } from '@/types/firebase';

export class ExamService {
  /**
   * Create a new exam
   */
  static async createExam(examData: Omit<Exam, 'id'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'exams'), {
        ...examData,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating exam:', error);
      throw error;
    }
  }

  /**
   * Get all exams
   */
  static async getExams(): Promise<Exam[]> {
    try {
      const examsSnapshot = await getDocs(
        query(collection(db, 'exams'), orderBy('createdAt', 'desc'))
      );
      return examsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Exam[];
    } catch (error) {
      console.error('Error getting exams:', error);
      throw error;
    }
  }

  /**
   * Get exam by ID
   */
  static async getExamById(examId: string): Promise<Exam | null> {
    try {
      const examDoc = await getDocs(
        query(collection(db, 'exams'), where('__name__', '==', examId))
      );
      
      if (examDoc.empty) {
        return null;
      }

      const doc = examDoc.docs[0];
      return {
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      } as Exam;
    } catch (error) {
      console.error('Error getting exam by ID:', error);
      throw error;
    }
  }

  /**
   * Update an exam
   */
  static async updateExam(examId: string, examData: Partial<Exam>): Promise<void> {
    try {
      const examRef = doc(db, 'exams', examId);
      await updateDoc(examRef, {
        ...examData,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error updating exam:', error);
      throw error;
    }
  }

  /**
   * Delete an exam
   */
  static async deleteExam(examId: string): Promise<void> {
    try {
      const examRef = doc(db, 'exams', examId);
      await deleteDoc(examRef);
    } catch (error) {
      console.error('Error deleting exam:', error);
      throw error;
    }
  }

  /**
   * Get exams by category
   */
  static async getExamsByCategory(categoryId: string): Promise<Exam[]> {
    try {
      const examsSnapshot = await getDocs(
        query(
          collection(db, 'exams'),
          where('categoryId', '==', categoryId),
          orderBy('createdAt', 'desc')
        )
      );
      return examsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Exam[];
    } catch (error) {
      console.error('Error getting exams by category:', error);
      throw error;
    }
  }

  /**
   * Get exams by creator
   */
  static async getExamsByCreator(createdBy: string): Promise<Exam[]> {
    try {
      const examsSnapshot = await getDocs(
        query(
          collection(db, 'exams'),
          where('createdBy', '==', createdBy),
          orderBy('createdAt', 'desc')
        )
      );
      return examsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Exam[];
    } catch (error) {
      console.error('Error getting exams by creator:', error);
      throw error;
    }
  }
}



