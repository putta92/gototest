import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy 
} from 'firebase/firestore';
import { db } from '@/config/firebase';

export interface Material {
  id: string;
  name: string;
  description?: string;
  materialType: 'notes' | 'video' | 'exam';
  groupId: string;
  isPaid: boolean;
  price?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface MaterialItem {
  id: string;
  materialId: string;
  contentId: string;
  title: string;
  type: 'notes' | 'video' | 'exam';
  order: number;
  isActive: boolean;
  createdAt: Date;
  createdBy: string;
}

export class MaterialService {
  /**
   * Get all materials for a specific group
   */
  static async getMaterialsByGroup(groupId: string): Promise<Material[]> {
    try {
      const materialsSnapshot = await getDocs(
        query(
          collection(db, 'materials'),
          where('groupId', '==', groupId),
          where('isActive', '==', true),
          orderBy('createdAt', 'desc')
        )
      );

      const materials: Material[] = [];
      materialsSnapshot.forEach((doc) => {
        const data = doc.data();
        materials.push({
          id: doc.id,
          name: data.name || 'Untitled Material',
          description: data.description || '',
          materialType: data.materialType || 'exam',
          groupId: data.groupId,
          isPaid: data.isPaid || false,
          price: data.price,
          isActive: data.isActive ?? true,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          createdBy: data.createdBy || '',
        });
      });

      return materials;
    } catch (error) {
      console.error('Error getting materials by group:', error);
      return [];
    }
  }

  /**
   * Get material by ID
   */
  static async getMaterialById(materialId: string): Promise<Material | null> {
    try {
      const materialDoc = await getDoc(doc(db, 'materials', materialId));
      if (materialDoc.exists()) {
        const data = materialDoc.data();
        return {
          id: materialDoc.id,
          name: data.name || 'Untitled Material',
          description: data.description || '',
          materialType: data.materialType || 'exam',
          groupId: data.groupId,
          isPaid: data.isPaid || false,
          price: data.price,
          isActive: data.isActive ?? true,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          createdBy: data.createdBy || '',
        };
      }
      return null;
    } catch (error) {
      console.error('Error getting material by ID:', error);
      return null;
    }
  }

  /**
   * Get all material items for a specific material
   */
  static async getMaterialItems(materialId: string): Promise<MaterialItem[]> {
    try {
      const itemsSnapshot = await getDocs(
        query(
          collection(db, 'materialItems'),
          where('materialId', '==', materialId),
          where('isActive', '==', true),
          orderBy('order', 'asc')
        )
      );

      const items: MaterialItem[] = [];
      itemsSnapshot.forEach((doc) => {
        const data = doc.data();
        items.push({
          id: doc.id,
          materialId: data.materialId,
          contentId: data.contentId,
          title: data.title || 'Untitled Item',
          type: data.type || 'exam',
          order: data.order || 0,
          isActive: data.isActive ?? true,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          createdBy: data.createdBy || '',
        });
      });

      return items;
    } catch (error) {
      console.error('Error getting material items:', error);
      return [];
    }
  }

  /**
   * Create a new material
   */
  static async createMaterial(materialData: Omit<Material, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const now = new Date();
      const docRef = await addDoc(collection(db, 'materials'), {
        ...materialData,
        createdAt: now,
        updatedAt: now,
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating material:', error);
      throw error;
    }
  }

  /**
   * Update a material
   */
  static async updateMaterial(materialId: string, updates: Partial<Material>): Promise<void> {
    try {
      const materialRef = doc(db, 'materials', materialId);
      await updateDoc(materialRef, {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error updating material:', error);
      throw error;
    }
  }

  /**
   * Delete a material
   */
  static async deleteMaterial(materialId: string): Promise<void> {
    try {
      const materialRef = doc(db, 'materials', materialId);
      await updateDoc(materialRef, {
        isActive: false,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error deleting material:', error);
      throw error;
    }
  }

  /**
   * Create a new material item
   */
  static async createMaterialItem(itemData: Omit<MaterialItem, 'id' | 'createdAt'>): Promise<string> {
    try {
      const now = new Date();
      const docRef = await addDoc(collection(db, 'materialItems'), {
        ...itemData,
        createdAt: now,
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating material item:', error);
      throw error;
    }
  }

  /**
   * Update a material item
   */
  static async updateMaterialItem(itemId: string, updates: Partial<MaterialItem>): Promise<void> {
    try {
      const itemRef = doc(db, 'materialItems', itemId);
      await updateDoc(itemRef, updates);
    } catch (error) {
      console.error('Error updating material item:', error);
      throw error;
    }
  }

  /**
   * Delete a material item
   */
  static async deleteMaterialItem(itemId: string): Promise<void> {
    try {
      const itemRef = doc(db, 'materialItems', itemId);
      await updateDoc(itemRef, {
        isActive: false,
      });
    } catch (error) {
      console.error('Error deleting material item:', error);
      throw error;
    }
  }
}

