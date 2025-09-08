import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, orderBy, getDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { ArrangedItemGroup } from '@/types/firebase';

export class ArrangeItemsService {
  // Get all arranged item groups for a specific material
  static async getArrangedItemGroupsByMaterial(materialId: string): Promise<ArrangedItemGroup[]> {
    try {
      const arrangedGroupsRef = collection(db, 'arrangedItemGroups');
      const q = query(
        arrangedGroupsRef,
        where('materialId', '==', materialId),
        where('isActive', '==', true)
      );
      const querySnapshot = await getDocs(q);
      
      const arrangedGroups: ArrangedItemGroup[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        arrangedGroups.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
        } as ArrangedItemGroup);
      });

      // Sort by sortOrder
      return arrangedGroups.sort((a, b) => a.sortOrder - b.sortOrder);
    } catch (error) {
      console.error('Error getting arranged item groups:', error);
      throw error;
    }
  }

  // Get arranged item group by ID
  static async getArrangedItemGroupById(groupId: string): Promise<ArrangedItemGroup | null> {
    try {
      const groupRef = doc(db, 'arrangedItemGroups', groupId);
      const groupDoc = await getDoc(groupRef);
      
      if (groupDoc.exists()) {
        const data = groupDoc.data();
        return {
          id: groupDoc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
        } as ArrangedItemGroup;
      }
      return null;
    } catch (error) {
      console.error('Error getting arranged item group:', error);
      throw error;
    }
  }

  // Create a new arranged item group
  static async createArrangedItemGroup(groupData: Omit<ArrangedItemGroup, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const arrangedGroupsRef = collection(db, 'arrangedItemGroups');
      
      // Filter out undefined values to prevent Firebase errors
      const cleanGroupData = Object.fromEntries(
        Object.entries(groupData).filter(([_, value]) => value !== undefined && value !== null)
      );
      
      const newGroup = {
        ...cleanGroupData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const docRef = await addDoc(arrangedGroupsRef, newGroup);
      return docRef.id;
    } catch (error) {
      console.error('Error creating arranged item group:', error);
      throw error;
    }
  }

  // Update an arranged item group
  static async updateArrangedItemGroup(groupId: string, updates: Partial<ArrangedItemGroup>): Promise<void> {
    try {
      const groupRef = doc(db, 'arrangedItemGroups', groupId);
      
      // Filter out undefined values to prevent Firebase errors
      const cleanUpdates = Object.fromEntries(
        Object.entries(updates).filter(([_, value]) => value !== undefined && value !== null)
      );
      
      await updateDoc(groupRef, {
        ...cleanUpdates,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating arranged item group:', error);
      throw error;
    }
  }

  // Delete an arranged item group
  static async deleteArrangedItemGroup(groupId: string): Promise<void> {
    try {
      const groupRef = doc(db, 'arrangedItemGroups', groupId);
      await deleteDoc(groupRef);
    } catch (error) {
      console.error('Error deleting arranged item group:', error);
      throw error;
    }
  }

  // Soft delete an arranged item group (set isActive to false)
  static async deactivateArrangedItemGroup(groupId: string): Promise<void> {
    try {
      const groupRef = doc(db, 'arrangedItemGroups', groupId);
      await updateDoc(groupRef, {
        isActive: false,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error deactivating arranged item group:', error);
      throw error;
    }
  }

  // Get the next sort order for a material
  static async getNextSortOrder(materialId: string): Promise<number> {
    try {
      const arrangedGroups = await this.getArrangedItemGroupsByMaterial(materialId);
      if (arrangedGroups.length === 0) {
        return 1;
      }
      return Math.max(...arrangedGroups.map(group => group.sortOrder)) + 1;
    } catch (error) {
      console.error('Error getting next sort order:', error);
      return 1;
    }
  }
}
