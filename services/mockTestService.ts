import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, orderBy, getDoc, limit } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { MockTest, MockTestAttempt, Question } from '@/types/firebase';

export interface MockTestCreationData {
  title: string;
  description: string;
  categoryId: string;
  thumbnail?: string;
  questions: Question[];
  duration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isPremium: boolean;
  showInstantAnswers: boolean;
  allowReview: boolean;
  isPaid?: boolean;
  price?: number;
  hasCountdown?: boolean;
  countdownHours?: number;
  expiryDate?: Date | null;
  tags?: string[];
  estimatedTime?: number;
  createdBy: string;
}

export class MockTestService {
  // Get all mock tests
  static async getAllMockTests(): Promise<MockTest[]> {
    try {
      const mockTestsRef = collection(db, 'mockTests');
      const querySnapshot = await getDocs(mockTestsRef);
      
      const mockTests: MockTest[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        mockTests.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          totalQuestions: data.questions?.length || 0
        } as MockTest);
      });

      return mockTests.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error) {
      console.error('Error getting mock tests:', error);
      throw error;
    }
  }

  // Get mock test by ID
  static async getMockTestById(id: string): Promise<MockTest | null> {
    try {
      const mockTestRef = doc(db, 'mockTests', id);
      const mockTestDoc = await getDoc(mockTestRef);
      
      if (mockTestDoc.exists()) {
        const data = mockTestDoc.data();
        return {
          id: mockTestDoc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          totalQuestions: data.questions?.length || 0
        } as MockTest;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting mock test by ID:', error);
      throw error;
    }
  }

  // Create new mock test
  static async createMockTest(mockTestData: MockTestCreationData): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'mockTests'), {
        ...mockTestData,
        totalQuestions: mockTestData.questions.length,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating mock test:', error);
      throw error;
    }
  }

  // Update mock test
  static async updateMockTest(id: string, mockTestData: Partial<MockTestCreationData>): Promise<void> {
    try {
      const mockTestRef = doc(db, 'mockTests', id);
      await updateDoc(mockTestRef, {
        ...mockTestData,
        totalQuestions: mockTestData.questions?.length,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating mock test:', error);
      throw error;
    }
  }

  // Delete mock test
  static async deleteMockTest(id: string): Promise<void> {
    try {
      const mockTestRef = doc(db, 'mockTests', id);
      await deleteDoc(mockTestRef);
    } catch (error) {
      console.error('Error deleting mock test:', error);
      throw error;
    }
  }

  // Get mock tests by category
  static async getMockTestsByCategory(categoryId: string): Promise<MockTest[]> {
    try {
      const mockTestsRef = collection(db, 'mockTests');
      const q = query(
        mockTestsRef,
        where('categoryId', '==', categoryId),
        where('isActive', '==', true),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      const mockTests: MockTest[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        mockTests.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          totalQuestions: data.questions?.length || 0
        } as MockTest);
      });

      return mockTests;
    } catch (error) {
      console.error('Error getting mock tests by category:', error);
      throw error;
    }
  }

  // Get mock tests by difficulty
  static async getMockTestsByDifficulty(difficulty: 'beginner' | 'intermediate' | 'advanced'): Promise<MockTest[]> {
    try {
      const mockTestsRef = collection(db, 'mockTests');
      const q = query(
        mockTestsRef,
        where('difficulty', '==', difficulty),
        where('isActive', '==', true),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      const mockTests: MockTest[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        mockTests.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          totalQuestions: data.questions?.length || 0
        } as MockTest);
      });

      return mockTests;
    } catch (error) {
      console.error('Error getting mock tests by difficulty:', error);
      throw error;
    }
  }

  // Save mock test attempt
  static async saveMockTestAttempt(attemptData: Omit<MockTestAttempt, 'id'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'mockTestAttempts'), {
        ...attemptData,
        completedAt: new Date()
      });
      return docRef.id;
    } catch (error) {
      console.error('Error saving mock test attempt:', error);
      throw error;
    }
  }

  // Get user's mock test attempts
  static async getUserMockTestAttempts(userId: string): Promise<MockTestAttempt[]> {
    try {
      const attemptsRef = collection(db, 'mockTestAttempts');
      const q = query(
        attemptsRef,
        where('userId', '==', userId),
        orderBy('completedAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      const attempts: MockTestAttempt[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        attempts.push({
          id: doc.id,
          ...data,
          completedAt: data.completedAt?.toDate ? data.completedAt.toDate() : new Date(data.completedAt)
        } as MockTestAttempt);
      });

      return attempts;
    } catch (error) {
      console.error('Error getting user mock test attempts:', error);
      throw error;
    }
  }

  // Get mock test attempts by mock test ID
  static async getMockTestAttemptsByMockTestId(mockTestId: string): Promise<MockTestAttempt[]> {
    try {
      const attemptsRef = collection(db, 'mockTestAttempts');
      const q = query(
        attemptsRef,
        where('mockTestId', '==', mockTestId),
        orderBy('completedAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      const attempts: MockTestAttempt[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        attempts.push({
          id: doc.id,
          ...data,
          completedAt: data.completedAt?.toDate ? data.completedAt.toDate() : new Date(data.completedAt)
        } as MockTestAttempt);
      });

      return attempts;
    } catch (error) {
      console.error('Error getting mock test attempts by mock test ID:', error);
      throw error;
    }
  }

  // Calculate mock test statistics
  static calculateMockTestStats(attempts: MockTestAttempt[]) {
    if (attempts.length === 0) {
      return {
        totalAttempts: 0,
        averageScore: 0,
        averageTimeSpent: 0,
        bestScore: 0,
        worstScore: 0
      };
    }

    const scores = attempts.map(attempt => attempt.score);
    const timeSpent = attempts.map(attempt => attempt.timeSpent);

    return {
      totalAttempts: attempts.length,
      averageScore: scores.reduce((sum, score) => sum + score, 0) / scores.length,
      averageTimeSpent: timeSpent.reduce((sum, time) => sum + time, 0) / timeSpent.length,
      bestScore: Math.max(...scores),
      worstScore: Math.min(...scores)
    };
  }

  // Get recent mock tests
  static async getRecentMockTests(limitCount: number = 10): Promise<MockTest[]> {
    try {
      const mockTestsRef = collection(db, 'mockTests');
      const q = query(
        mockTestsRef,
        where('isActive', '==', true),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );
      const querySnapshot = await getDocs(q);
      
      const mockTests: MockTest[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        mockTests.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          totalQuestions: data.questions?.length || 0
        } as MockTest);
      });

      return mockTests;
    } catch (error) {
      console.error('Error getting recent mock tests:', error);
      throw error;
    }
  }

  // Search mock tests by title or description
  static async searchMockTests(searchTerm: string): Promise<MockTest[]> {
    try {
      const mockTestsRef = collection(db, 'mockTests');
      const querySnapshot = await getDocs(mockTestsRef);
      
      const mockTests: MockTest[] = [];
      const searchLower = searchTerm.toLowerCase();
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const title = data.title?.toLowerCase() || '';
        const description = data.description?.toLowerCase() || '';
        
        if (title.includes(searchLower) || description.includes(searchLower)) {
          mockTests.push({
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
            updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
            totalQuestions: data.questions?.length || 0
          } as MockTest);
        }
      });

      return mockTests.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error) {
      console.error('Error searching mock tests:', error);
      throw error;
    }
  }
}























