import { db } from '@/config/firebase';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where, orderBy } from 'firebase/firestore';
import { Video } from '@/types/firebase';

export class VideoService {
  /**
   * Create a new video
   */
  static async createVideo(videoData: Omit<Video, 'id'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'videos'), {
        ...videoData,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating video:', error);
      throw error;
    }
  }

  /**
   * Get all videos
   */
  static async getVideos(): Promise<Video[]> {
    try {
      const videosSnapshot = await getDocs(
        query(collection(db, 'videos'), orderBy('createdAt', 'desc'))
      );
      return videosSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Video[];
    } catch (error) {
      console.error('Error getting videos:', error);
      throw error;
    }
  }

  /**
   * Get video by ID
   */
  static async getVideoById(videoId: string): Promise<Video | null> {
    try {
      const videoDoc = await getDocs(
        query(collection(db, 'videos'), where('__name__', '==', videoId))
      );
      
      if (videoDoc.empty) {
        return null;
      }

      const doc = videoDoc.docs[0];
      return {
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      } as Video;
    } catch (error) {
      console.error('Error getting video by ID:', error);
      throw error;
    }
  }

  /**
   * Update a video
   */
  static async updateVideo(videoId: string, videoData: Partial<Video>): Promise<void> {
    try {
      const videoRef = doc(db, 'videos', videoId);
      await updateDoc(videoRef, {
        ...videoData,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error updating video:', error);
      throw error;
    }
  }

  /**
   * Delete a video
   */
  static async deleteVideo(videoId: string): Promise<void> {
    try {
      const videoRef = doc(db, 'videos', videoId);
      await deleteDoc(videoRef);
    } catch (error) {
      console.error('Error deleting video:', error);
      throw error;
    }
  }

  /**
   * Get videos by category
   */
  static async getVideosByCategory(categoryId: string): Promise<Video[]> {
    try {
      const videosSnapshot = await getDocs(
        query(
          collection(db, 'videos'),
          where('categoryId', '==', categoryId),
          orderBy('createdAt', 'desc')
        )
      );
      return videosSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Video[];
    } catch (error) {
      console.error('Error getting videos by category:', error);
      throw error;
    }
  }

  /**
   * Get videos by creator
   */
  static async getVideosByCreator(createdBy: string): Promise<Video[]> {
    try {
      const videosSnapshot = await getDocs(
        query(
          collection(db, 'videos'),
          where('createdBy', '==', createdBy),
          orderBy('createdAt', 'desc')
        )
      );
      return videosSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Video[];
    } catch (error) {
      console.error('Error getting videos by creator:', error);
      throw error;
    }
  }

  /**
   * Get active videos only
   */
  static async getActiveVideos(): Promise<Video[]> {
    try {
      const videosSnapshot = await getDocs(
        query(
          collection(db, 'videos'),
          where('isActive', '==', true),
          orderBy('createdAt', 'desc')
        )
      );
      return videosSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Video[];
    } catch (error) {
      console.error('Error getting active videos:', error);
      throw error;
    }
  }
}



