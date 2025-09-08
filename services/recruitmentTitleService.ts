import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/config/firebase';

export interface RecruitmentTitle {
  id: string;
  name: string;
  shortName: string; // e.g., "TNPSC", "UPSC"
  description: string;
  icon: string; // emoji or icon name
  color: string; // hex color
  isActive: boolean;
  sortOrder: number; // for custom ordering
  totalUsers: number; // count of users studying for this title
  totalContent: number; // count of content items for this title
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy?: string;
}

const DEFAULT_RECRUITMENT_TITLES = [
  { 
    name: 'Tamil Nadu Public Service Commission', 
    shortName: 'TNPSC', 
    icon: '🏛️', 
    color: '#DC2626', 
    description: 'Tamil Nadu state government recruitment exams',
    sortOrder: 1
  },
  { 
    name: 'Union Public Service Commission', 
    shortName: 'UPSC', 
    icon: '🇮🇳', 
    color: '#059669', 
    description: 'Central government civil services examination',
    sortOrder: 2
  },
  { 
    name: 'Staff Selection Commission', 
    shortName: 'SSC', 
    icon: '👥', 
    color: '#2563EB', 
    description: 'Staff Selection Commission examinations',
    sortOrder: 3
  },
  { 
    name: 'Railway Recruitment Board', 
    shortName: 'RRB', 
    icon: '🚂', 
    color: '#7C3AED', 
    description: 'Railway recruitment examinations',
    sortOrder: 4
  },
  { 
    name: 'Banking Examinations', 
    shortName: 'BANKING', 
    icon: '🏦', 
    color: '#F59E0B', 
    description: 'Banking sector recruitment exams',
    sortOrder: 5
  },
];

export class RecruitmentTitleService {
  static async getAllTitles(): Promise<RecruitmentTitle[]> {
    try {
      const titlesRef = collection(db, 'recruitmentTitles');
      const q = query(titlesRef, orderBy('sortOrder', 'asc'));
      const querySnapshot = await getDocs(q);
      
      const titles: RecruitmentTitle[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        // Only include active titles
        if (data.isActive !== false) {
          titles.push({
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
            updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
          } as RecruitmentTitle);
        }
      });

      // Sort by name after fetching to avoid index requirement
      return titles.sort((a, b) => a.name.localeCompare(b.name));
    } catch (error) {
      console.error('Error getting recruitment titles:', error);
      throw error;
    }
  }

  static async getAllTitlesForAdmin(): Promise<RecruitmentTitle[]> {
    try {
      const titlesRef = collection(db, 'recruitmentTitles');
      const q = query(titlesRef, orderBy('sortOrder', 'asc'));
      const querySnapshot = await getDocs(q);
      
      const titles: RecruitmentTitle[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        titles.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
        } as RecruitmentTitle);
      });

      // Sort by name after fetching to avoid index requirement
      return titles.sort((a, b) => a.name.localeCompare(b.name));
    } catch (error) {
      console.error('Error getting all recruitment titles:', error);
      throw error;
    }
  }

  static async createTitle(titleData: Omit<RecruitmentTitle, 'id' | 'createdAt' | 'updatedAt' | 'totalUsers' | 'totalContent'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'recruitmentTitles'), {
        ...titleData,
        totalUsers: 0,
        totalContent: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating recruitment title:', error);
      throw error;
    }
  }

  static async updateTitle(id: string, titleData: Partial<RecruitmentTitle>): Promise<void> {
    try {
      const titleRef = doc(db, 'recruitmentTitles', id);
      await updateDoc(titleRef, {
        ...titleData,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating recruitment title:', error);
      throw error;
    }
  }

  static async deleteTitle(id: string): Promise<void> {
    try {
      console.log('🗑️ [Service] Starting deletion for recruitment title with ID:', id);
      console.log('🗑️ [Service] Creating document reference...');
      
      const titleRef = doc(db, 'recruitmentTitles', id);
      console.log('🗑️ [Service] Document reference created:', titleRef.path);
      
      console.log('🗑️ [Service] Calling deleteDoc...');
      await deleteDoc(titleRef);
      
      console.log('✅ [Service] deleteDoc completed successfully');
      console.log('✅ [Service] Recruitment title deleted successfully');
    } catch (error) {
      console.error('❌ [Service] Error deleting recruitment title:', error);
      console.error('❌ [Service] Error type:', typeof error);
      console.error('❌ [Service] Error message:', error.message);
      console.error('❌ [Service] Error code:', error.code);
      console.error('❌ [Service] Error stack:', error.stack);
      console.error('❌ [Service] Full error object:', JSON.stringify(error, null, 2));
      throw error;
    }
  }

  static async getTitleById(id: string): Promise<RecruitmentTitle | null> {
    try {
      const titleRef = doc(db, 'recruitmentTitles', id);
      const titleDoc = await getDocs(query(collection(db, 'recruitmentTitles'), where('__name__', '==', id)));
      
      if (titleDoc.empty) {
        return null;
      }

      const data = titleDoc.docs[0].data();
      return {
        id: titleDoc.docs[0].id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt)
      } as RecruitmentTitle;
    } catch (error) {
      console.error('Error getting recruitment title by ID:', error);
      throw error;
    }
  }

  static async initializeDefaultTitles(): Promise<void> {
    try {
      const existingTitles = await this.getAllTitlesForAdmin();
      
      if (existingTitles.length === 0) {
        console.log('Initializing default recruitment titles...');
        
        for (const titleData of DEFAULT_RECRUITMENT_TITLES) {
          await this.createTitle({
            ...titleData,
            isActive: true,
            createdBy: 'system'
          });
        }
        
        console.log('Default recruitment titles initialized successfully');
      }
    } catch (error) {
      console.error('Error initializing default recruitment titles:', error);
      throw error;
    }
  }

  static async updateTitleStats(id: string, totalUsers?: number, totalContent?: number): Promise<void> {
    try {
      const titleRef = doc(db, 'recruitmentTitles', id);
      const updates: any = { updatedAt: new Date() };
      
      if (totalUsers !== undefined) updates.totalUsers = totalUsers;
      if (totalContent !== undefined) updates.totalContent = totalContent;
      
      await updateDoc(titleRef, updates);
    } catch (error) {
      console.error('Error updating recruitment title stats:', error);
      throw error;
    }
  }
}

