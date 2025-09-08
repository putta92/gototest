import { db } from '@/config/firebase';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where, orderBy } from 'firebase/firestore';
import { Notes } from '@/types/firebase';

export class NotesService {
  /**
   * Create new notes
   */
  static async createNotes(notesData: Omit<Notes, 'id'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'notes'), {
        ...notesData,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating notes:', error);
      throw error;
    }
  }

  /**
   * Get all notes
   */
  static async getNotes(): Promise<Notes[]> {
    try {
      const notesSnapshot = await getDocs(
        query(collection(db, 'notes'), orderBy('createdAt', 'desc'))
      );
      return notesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Notes[];
    } catch (error) {
      console.error('Error getting notes:', error);
      throw error;
    }
  }

  /**
   * Get notes by ID
   */
  static async getNotesById(notesId: string): Promise<Notes | null> {
    try {
      const notesDoc = await getDocs(
        query(collection(db, 'notes'), where('__name__', '==', notesId))
      );
      
      if (notesDoc.empty) {
        return null;
      }

      const doc = notesDoc.docs[0];
      return {
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      } as Notes;
    } catch (error) {
      console.error('Error getting notes by ID:', error);
      throw error;
    }
  }

  /**
   * Update notes
   */
  static async updateNotes(notesId: string, notesData: Partial<Notes>): Promise<void> {
    try {
      const notesRef = doc(db, 'notes', notesId);
      await updateDoc(notesRef, {
        ...notesData,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error updating notes:', error);
      throw error;
    }
  }

  /**
   * Delete notes
   */
  static async deleteNotes(notesId: string): Promise<void> {
    try {
      const notesRef = doc(db, 'notes', notesId);
      await deleteDoc(notesRef);
    } catch (error) {
      console.error('Error deleting notes:', error);
      throw error;
    }
  }

  /**
   * Get notes by category
   */
  static async getNotesByCategory(categoryId: string): Promise<Notes[]> {
    try {
      const notesSnapshot = await getDocs(
        query(
          collection(db, 'notes'),
          where('categoryId', '==', categoryId),
          orderBy('createdAt', 'desc')
        )
      );
      return notesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Notes[];
    } catch (error) {
      console.error('Error getting notes by category:', error);
      throw error;
    }
  }

  /**
   * Get notes by creator
   */
  static async getNotesByCreator(createdBy: string): Promise<Notes[]> {
    try {
      const notesSnapshot = await getDocs(
        query(
          collection(db, 'notes'),
          where('createdBy', '==', createdBy),
          orderBy('createdAt', 'desc')
        )
      );
      return notesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Notes[];
    } catch (error) {
      console.error('Error getting notes by creator:', error);
      throw error;
    }
  }

  /**
   * Get active notes only
   */
  static async getActiveNotes(): Promise<Notes[]> {
    try {
      const notesSnapshot = await getDocs(
        query(
          collection(db, 'notes'),
          where('isActive', '==', true),
          orderBy('createdAt', 'desc')
        )
      );
      return notesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Notes[];
    } catch (error) {
      console.error('Error getting active notes:', error);
      throw error;
    }
  }
}



