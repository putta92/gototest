import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/config/firebase';

export interface Group {
  id: string;
  titleId: string; // Reference to recruitment title
  name: string;
  description: string;
  language: 'english' | 'tamil' | 'both';
  announcement?: string; // Exam announcement/update info
  icon: string; // emoji or icon
  color: string; // hex color
  isActive: boolean;
  sortOrder: number;
  totalPDFs: number;
  totalVideos: number;
  totalBundles: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy?: string;
}

export interface GroupContent {
  id: string;
  groupId: string;
  type: 'pdf' | 'video' | 'bundle';
  contentId: string; // Reference to actual content
  title: string;
  description?: string;
  thumbnail?: string;
  duration?: number; // for videos
  fileSize?: number; // for PDFs
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export class GroupService {
  // Get all groups for a specific recruitment title
  static async getGroupsByTitle(titleId: string): Promise<Group[]> {
    try {
      const groupsRef = collection(db, 'groups');
      const q = query(
        groupsRef, 
        where('titleId', '==', titleId)
      );
      const querySnapshot = await getDocs(q);
      
      const groups: Group[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        // Only include active groups
        if (data.isActive !== false) {
          groups.push({
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
            updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
          } as Group);
        }
      });

      // Sort by sortOrder first, then by name to avoid index requirement
      return groups.sort((a, b) => {
        if (a.sortOrder !== b.sortOrder) {
          return a.sortOrder - b.sortOrder;
        }
        return a.name.localeCompare(b.name);
      });
    } catch (error) {
      console.error('Error getting groups by title:', error);
      throw error;
    }
  }

  // Get all groups for admin (including inactive)
  static async getGroupsByTitleForAdmin(titleId: string): Promise<Group[]> {
    try {
      const groupsRef = collection(db, 'groups');
      const q = query(
        groupsRef, 
        where('titleId', '==', titleId)
      );
      const querySnapshot = await getDocs(q);
      
      const groups: Group[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        groups.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
        } as Group);
      });

      // Sort by sortOrder first, then by name to avoid index requirement
      return groups.sort((a, b) => {
        if (a.sortOrder !== b.sortOrder) {
          return a.sortOrder - b.sortOrder;
        }
        return a.name.localeCompare(b.name);
      });
    } catch (error) {
      console.error('Error getting groups by title for admin:', error);
      throw error;
    }
  }

  // Create a new group
  static async createGroup(groupData: Omit<Group, 'id' | 'createdAt' | 'updatedAt' | 'totalPDFs' | 'totalVideos' | 'totalBundles'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'groups'), {
        ...groupData,
        totalPDFs: 0,
        totalVideos: 0,
        totalBundles: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating group:', error);
      throw error;
    }
  }

  // Update a group
  static async updateGroup(id: string, groupData: Partial<Group>): Promise<void> {
    try {
      const groupRef = doc(db, 'groups', id);
      await updateDoc(groupRef, {
        ...groupData,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating group:', error);
      throw error;
    }
  }

  // Delete a group
  static async deleteGroup(id: string): Promise<void> {
    try {
      const groupRef = doc(db, 'groups', id);
      await deleteDoc(groupRef);
    } catch (error) {
      console.error('Error deleting group:', error);
      throw error;
    }
  }

  // Get group by ID
  static async getGroupById(id: string): Promise<Group | null> {
    try {
      const groupRef = doc(db, 'groups', id);
      const groupDoc = await getDocs(query(collection(db, 'groups'), where('__name__', '==', id)));
      
      if (groupDoc.empty) {
        return null;
      }

      const data = groupDoc.docs[0].data();
      return {
        id: groupDoc.docs[0].id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
      } as Group;
    } catch (error) {
      console.error('Error getting group by ID:', error);
      throw error;
    }
  }

  // Get content for a specific group
  static async getGroupContent(groupId: string, type?: 'pdf' | 'video' | 'bundle'): Promise<GroupContent[]> {
    try {
      const contentRef = collection(db, 'groupContent');
      let q;

      if (type) {
        q = query(
          contentRef,
          where('groupId', '==', groupId),
          where('type', '==', type)
        );
      } else {
        q = query(
          contentRef,
          where('groupId', '==', groupId),
          orderBy('sortOrder', 'asc')
        );
      }

      const querySnapshot = await getDocs(q);
      
      const content: GroupContent[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        // Only include active content
        if (data.isActive !== false) {
          content.push({
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
            updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
          } as GroupContent);
        }
      });

      // Sort by sortOrder first, then by title to avoid index requirement
      return content.sort((a, b) => {
        if (a.sortOrder !== b.sortOrder) {
          return a.sortOrder - b.sortOrder;
        }
        return a.title.localeCompare(b.title);
      });
    } catch (error) {
      console.error('Error getting group content:', error);
      throw error;
    }
  }

  // Add content to a group
  static async addContentToGroup(contentData: Omit<GroupContent, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'groupContent'), {
        ...contentData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return docRef.id;
    } catch (error) {
      console.error('Error adding content to group:', error);
      throw error;
    }
  }

  // Remove content from a group
  static async removeContentFromGroup(contentId: string): Promise<void> {
    try {
      const contentRef = doc(db, 'groupContent', contentId);
      await deleteDoc(contentRef);
    } catch (error) {
      console.error('Error removing content from group:', error);
      throw error;
    }
  }

  // Update group stats
  static async updateGroupStats(groupId: string, totalPDFs?: number, totalVideos?: number, totalBundles?: number): Promise<void> {
    try {
      const groupRef = doc(db, 'groups', groupId);
      const updates: any = { updatedAt: new Date() };
      
      if (totalPDFs !== undefined) updates.totalPDFs = totalPDFs;
      if (totalVideos !== undefined) updates.totalVideos = totalVideos;
      if (totalBundles !== undefined) updates.totalBundles = totalBundles;
      
      await updateDoc(groupRef, updates);
    } catch (error) {
      console.error('Error updating group stats:', error);
      throw error;
    }
  }

  // Get groups by language
  static async getGroupsByLanguage(titleId: string, language: 'english' | 'tamil'): Promise<Group[]> {
    try {
      const groupsRef = collection(db, 'groups');
      const q = query(
        groupsRef, 
        where('titleId', '==', titleId),
        where('language', 'in', [language, 'both'])
      );
      const querySnapshot = await getDocs(q);
      
      const groups: Group[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        // Only include active groups
        if (data.isActive !== false) {
          groups.push({
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
            updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
          } as Group);
        }
      });

      // Sort by sortOrder first, then by name to avoid index requirement
      return groups.sort((a, b) => {
        if (a.sortOrder !== b.sortOrder) {
          return a.sortOrder - b.sortOrder;
        }
        return a.name.localeCompare(b.name);
      });
    } catch (error) {
      console.error('Error getting groups by language:', error);
      throw error;
    }
  }
}

