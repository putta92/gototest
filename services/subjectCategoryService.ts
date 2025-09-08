import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/config/firebase';

export interface SubjectCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DEFAULT_SUBJECTS = [
  { name: 'English', icon: '📚', color: '#8B5CF6', description: 'English language and literature' },
  { name: 'Mathematics', icon: '🔢', color: '#EF4444', description: 'Mathematical concepts and problem solving' },
  { name: 'History', icon: '🏛️', color: '#DC2626', description: 'Historical events and civilizations' },
  { name: 'Science', icon: '🔬', color: '#10B981', description: 'Scientific knowledge and experiments' },
  { name: 'Geography', icon: '🌍', color: '#059669', description: 'World geography and cultures' },
  { name: 'Physics', icon: '⚡', color: '#7C3AED', description: 'Physical sciences and mechanics' },
  { name: 'Chemistry', icon: '🧪', color: '#F59E0B', description: 'Chemical reactions and compounds' },
  { name: 'Biology', icon: '🧬', color: '#10B981', description: 'Life sciences and organisms' },
  { name: 'Computer Science', icon: '💻', color: '#3B82F6', description: 'Programming and software development' },
  { name: 'Economics', icon: '💰', color: '#F59E0B', description: 'Economic principles and finance' },
  { name: 'Literature', icon: '📖', color: '#8B5CF6', description: 'Literary works and analysis' },
  { name: 'Art', icon: '🎨', color: '#EC4899', description: 'Creative arts and design' },
  { name: 'Music', icon: '🎵', color: '#8B5CF6', description: 'Musical theory and performance' },
  { name: 'Physical Education', icon: '⚽', color: '#059669', description: 'Sports and physical fitness' },
  { name: 'Psychology', icon: '🧠', color: '#7C3AED', description: 'Human behavior and mental processes' },
];

export class SubjectCategoryService {
  static async getAllCategories(): Promise<SubjectCategory[]> {
    try {
      const categoriesRef = collection(db, 'subjectCategories');
      const querySnapshot = await getDocs(categoriesRef);
      
      const categories: SubjectCategory[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        // Only include active categories
        if (data.isActive !== false) {
          categories.push({
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
            updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
          } as SubjectCategory);
        }
      });

      // Sort by name
      categories.sort((a, b) => a.name.localeCompare(b.name));

      return categories;
    } catch (error) {
      console.error('Error getting categories:', error);
      throw error;
    }
  }

  static async createCategory(categoryData: Omit<SubjectCategory, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'subjectCategories'), {
        ...categoryData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    }
  }

  static async updateCategory(id: string, categoryData: Partial<SubjectCategory>): Promise<void> {
    try {
      const categoryRef = doc(db, 'subjectCategories', id);
      await updateDoc(categoryRef, {
        ...categoryData,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  }

  static async deleteCategory(id: string): Promise<void> {
    try {
      const categoryRef = doc(db, 'subjectCategories', id);
      await deleteDoc(categoryRef);
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  }

  static async initializeDefaultCategories(): Promise<void> {
    try {
      const existingCategories = await this.getAllCategories();
      
      if (existingCategories.length === 0) {
        console.log('No categories found, creating defaults...');
        
        for (const defaultCat of DEFAULT_SUBJECTS) {
          await this.createCategory({
            name: defaultCat.name,
            description: defaultCat.description,
            icon: defaultCat.icon,
            color: defaultCat.color,
            isActive: true
          });
        }
        
        console.log('Default categories created successfully');
      }
    } catch (error) {
      console.error('Error initializing default categories:', error);
      throw error;
    }
  }

  static async getCategoryById(id: string): Promise<SubjectCategory | null> {
    try {
      const categoryRef = doc(db, 'subjectCategories', id);
      const categoryDoc = await getDocs(query(collection(db, 'subjectCategories'), where('__name__', '==', id)));
      
      if (!categoryDoc.empty) {
        const data = categoryDoc.docs[0].data();
        return {
          id: categoryDoc.docs[0].id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
        } as SubjectCategory;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting category by ID:', error);
      throw error;
    }
  }

  static async getCategoryByName(name: string): Promise<SubjectCategory | null> {
    try {
      const categoriesRef = collection(db, 'subjectCategories');
      const q = query(categoriesRef, where('name', '==', name), where('isActive', '==', true));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const data = querySnapshot.docs[0].data();
        return {
          id: querySnapshot.docs[0].id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
        } as SubjectCategory;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting category by name:', error);
      throw error;
    }
  }
}
