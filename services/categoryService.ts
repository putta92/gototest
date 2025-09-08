import { db } from '@/config/firebase';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where, orderBy } from 'firebase/firestore';
import { Category } from '@/types/firebase';

export class CategoryService {
  /**
   * Create a new category
   */
  static async createCategory(categoryData: Omit<Category, 'id'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'categories'), {
        ...categoryData,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    }
  }

  /**
   * Get all categories
   */
  static async getCategories(): Promise<Category[]> {
    try {
      const categoriesSnapshot = await getDocs(
        query(collection(db, 'categories'), orderBy('name', 'asc'))
      );
      return categoriesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Category[];
    } catch (error) {
      console.error('Error getting categories:', error);
      throw error;
    }
  }

  /**
   * Get active categories only
   */
  static async getActiveCategories(): Promise<Category[]> {
    try {
      const categoriesSnapshot = await getDocs(
        query(
          collection(db, 'categories'),
          where('isActive', '==', true),
          orderBy('name', 'asc')
        )
      );
      return categoriesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Category[];
    } catch (error) {
      console.error('Error getting active categories:', error);
      throw error;
    }
  }

  /**
   * Get category by ID
   */
  static async getCategoryById(categoryId: string): Promise<Category | null> {
    try {
      const categoryDoc = await getDocs(
        query(collection(db, 'categories'), where('__name__', '==', categoryId))
      );
      
      if (categoryDoc.empty) {
        return null;
      }

      const doc = categoryDoc.docs[0];
      return {
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      } as Category;
    } catch (error) {
      console.error('Error getting category by ID:', error);
      throw error;
    }
  }

  /**
   * Update a category
   */
  static async updateCategory(categoryId: string, categoryData: Partial<Category>): Promise<void> {
    try {
      const categoryRef = doc(db, 'categories', categoryId);
      await updateDoc(categoryRef, {
        ...categoryData,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  }

  /**
   * Delete a category
   */
  static async deleteCategory(categoryId: string): Promise<void> {
    try {
      const categoryRef = doc(db, 'categories', categoryId);
      await deleteDoc(categoryRef);
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  }

  /**
   * Toggle category active status
   */
  static async toggleCategoryStatus(categoryId: string): Promise<void> {
    try {
      const category = await this.getCategoryById(categoryId);
      if (category) {
        await this.updateCategory(categoryId, { isActive: !category.isActive });
      }
    } catch (error) {
      console.error('Error toggling category status:', error);
      throw error;
    }
  }
}



