import { 
  collection, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy,
  writeBatch,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { NotesBundle, Notes } from '@/types/firebase';

export interface CreateNotesBundleData {
  title: string;
  description: string;
  categoryId: string;
  thumbnailUrl?: string;
  notes: Array<{
    notesId: string;
    title: string;
    description?: string;
    isPaid: boolean;
    price?: number;
    sortOrder: number;
  }>;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isPremium: boolean;
  isPaid: boolean;
  price?: number;
  bundlePrice?: number;
  hasCountdown?: boolean;
  countdownHours?: number;
  expiryDate?: Date | null;
  tags: string[];
  isActive: boolean;
  createdBy: string;
}

export interface UpdateNotesBundleData {
  title?: string;
  description?: string;
  categoryId?: string;
  thumbnailUrl?: string;
  notes?: Array<{
    notesId: string;
    title: string;
    description?: string;
    isPaid: boolean;
    price?: number;
    sortOrder: number;
  }>;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  isPremium?: boolean;
  isPaid?: boolean;
  price?: number;
  bundlePrice?: number;
  hasCountdown?: boolean;
  countdownHours?: number;
  expiryDate?: Date | null;
  tags?: string[];
  isActive?: boolean;
  updatedBy: string;
}

export class NotesBundleService {
  // Get all notes bundles
  static async getAllNotesBundles(): Promise<NotesBundle[]> {
    try {
      const bundlesRef = collection(db, 'notesBundles');
      const q = query(bundlesRef, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      const bundles: NotesBundle[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        bundles.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as NotesBundle);
      });
      
      return bundles;
    } catch (error) {
      console.error('Error getting notes bundles:', error);
      throw error;
    }
  }

  // Get notes bundle by ID
  static async getNotesBundleById(id: string): Promise<NotesBundle | null> {
    try {
      const bundleRef = doc(db, 'notesBundles', id);
      const bundleDoc = await getDoc(bundleRef);
      
      if (!bundleDoc.exists()) {
        return null;
      }
      
      const data = bundleDoc.data();
      return {
        id: bundleDoc.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as NotesBundle;
    } catch (error) {
      console.error('Error getting notes bundle:', error);
      throw error;
    }
  }

  // Get notes bundles by category
  static async getNotesBundlesByCategory(categoryId: string): Promise<NotesBundle[]> {
    try {
      const bundlesRef = collection(db, 'notesBundles');
      const q = query(
        bundlesRef, 
        where('categoryId', '==', categoryId),
        where('isActive', '==', true),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      
      const bundles: NotesBundle[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        bundles.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as NotesBundle);
      });
      
      return bundles;
    } catch (error) {
      console.error('Error getting notes bundles by category:', error);
      throw error;
    }
  }

  // Create new notes bundle
  static async createNotesBundle(bundleData: CreateNotesBundleData): Promise<string> {
    try {
      const bundlesRef = collection(db, 'notesBundles');
      const bundleToCreate = {
        ...bundleData,
        totalNotes: bundleData.notes.length,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      
      const docRef = await addDoc(bundlesRef, bundleToCreate);
      return docRef.id;
    } catch (error) {
      console.error('Error creating notes bundle:', error);
      throw error;
    }
  }

  // Update notes bundle
  static async updateNotesBundle(id: string, updateData: UpdateNotesBundleData): Promise<void> {
    try {
      const bundleRef = doc(db, 'notesBundles', id);
      const updatePayload = {
        ...updateData,
        updatedAt: serverTimestamp(),
      };
      
      // Update totalNotes if notes array is provided
      if (updateData.notes) {
        updatePayload.totalNotes = updateData.notes.length;
      }
      
      await updateDoc(bundleRef, updatePayload);
    } catch (error) {
      console.error('Error updating notes bundle:', error);
      throw error;
    }
  }

  // Delete notes bundle
  static async deleteNotesBundle(id: string): Promise<void> {
    try {
      const bundleRef = doc(db, 'notesBundles', id);
      await deleteDoc(bundleRef);
    } catch (error) {
      console.error('Error deleting notes bundle:', error);
      throw error;
    }
  }

  // Reorder notes in bundle
  static async reorderNotesInBundle(bundleId: string, notes: Array<{
    notesId: string;
    title: string;
    description?: string;
    isPaid: boolean;
    price?: number;
    sortOrder: number;
  }>): Promise<void> {
    try {
      const bundleRef = doc(db, 'notesBundles', bundleId);
      await updateDoc(bundleRef, {
        notes: notes,
        totalNotes: notes.length,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error reordering notes in bundle:', error);
      throw error;
    }
  }

  // Add note to bundle
  static async addNoteToBundle(bundleId: string, noteData: {
    notesId: string;
    title: string;
    description?: string;
    isPaid: boolean;
    price?: number;
  }): Promise<void> {
    try {
      const bundleRef = doc(db, 'notesBundles', bundleId);
      const bundleDoc = await getDoc(bundleRef);
      
      if (!bundleDoc.exists()) {
        throw new Error('Bundle not found');
      }
      
      const bundle = bundleDoc.data() as NotesBundle;
      const newNote = {
        ...noteData,
        sortOrder: bundle.notes.length,
      };
      
      const updatedNotes = [...bundle.notes, newNote];
      
      await updateDoc(bundleRef, {
        notes: updatedNotes,
        totalNotes: updatedNotes.length,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error adding note to bundle:', error);
      throw error;
    }
  }

  // Remove note from bundle
  static async removeNoteFromBundle(bundleId: string, notesId: string): Promise<void> {
    try {
      const bundleRef = doc(db, 'notesBundles', bundleId);
      const bundleDoc = await getDoc(bundleRef);
      
      if (!bundleDoc.exists()) {
        throw new Error('Bundle not found');
      }
      
      const bundle = bundleDoc.data() as NotesBundle;
      const updatedNotes = bundle.notes.filter(note => note.notesId !== notesId);
      
      // Reorder remaining notes
      const reorderedNotes = updatedNotes.map((note, index) => ({
        ...note,
        sortOrder: index,
      }));
      
      await updateDoc(bundleRef, {
        notes: reorderedNotes,
        totalNotes: reorderedNotes.length,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error removing note from bundle:', error);
      throw error;
    }
  }

  // Get notes bundles with full notes data
  static async getNotesBundlesWithNotes(): Promise<NotesBundle[]> {
    try {
      const bundles = await this.getAllNotesBundles();
      
      // Get all notes data for bundles
      const notesRef = collection(db, 'notes');
      const notesSnapshot = await getDocs(notesRef);
      const notesMap = new Map<string, Notes>();
      
      notesSnapshot.forEach((doc) => {
        const data = doc.data();
        notesMap.set(doc.id, {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as Notes);
      });
      
      // Attach notes data to bundles
      return bundles.map(bundle => ({
        ...bundle,
        notes: bundle.notes.map(note => ({
          ...note,
          notesData: notesMap.get(note.notesId),
        })),
      }));
    } catch (error) {
      console.error('Error getting notes bundles with notes:', error);
      throw error;
    }
  }

  // Get active notes bundles (for public display)
  static async getActiveNotesBundles(): Promise<NotesBundle[]> {
    try {
      const bundlesRef = collection(db, 'notesBundles');
      const q = query(
        bundlesRef, 
        where('isActive', '==', true),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      
      const bundles: NotesBundle[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        bundles.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as NotesBundle);
      });
      
      return bundles;
    } catch (error) {
      console.error('Error getting active notes bundles:', error);
      throw error;
    }
  }
}



