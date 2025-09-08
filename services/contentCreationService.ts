import { ThumbnailGenerationService } from './thumbnailGenerationService';
import { FirestoreService } from './firestoreService';
import { Exam, Video, Notes } from '@/types/firebase';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '@/config/firebase';

export interface ExamCreationData {
  title: string;
  description: string;
  categoryId: string;
  thumbnail?: string;
  questions: any[];
  duration: number;
  passingScore: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isPremium: boolean;
  allowPauseResume: boolean;
  isPaid?: boolean;
  price?: number;
  hasCountdown?: boolean;
  countdownHours?: number;
  expiryDate?: Date | null;
  createdBy: string;
}

export interface VideoCreationData {
  title: string;
  description: string;
  categoryId: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration: number;
  isPremium: boolean;
  isPaid?: boolean;
  price?: number;
  hasCountdown?: boolean;
  countdownHours?: number;
  expiryDate?: Date | null;
  tags: string[];
  createdBy: string;
}

export interface NotesCreationData {
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: {
    english: string;
    tamil: string;
  };
  description: {
    english: string;
    tamil: string;
  };
  // Backward compatibility
  legacyTitle?: string;
  legacyDescription?: string;
  categoryId: string;
  thumbnailUrl?: string;
  images: Array<{
    fileName: string;
    downloadURL: string;
    order: number;
  }>;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isPremium: boolean;
  isPaid?: boolean;
  price?: number;
  hasCountdown?: boolean;
  countdownHours?: number;
  expiryDate?: Date | null;
  tags: string[];
  createdBy: string;
}



export interface BundleCreationData {
  title: string;
  description: string;
  price: number;
  uniqueUrl: string;
  contents: any[];
}

export class ContentCreationService {
  /**
   * Create an exam with auto-generated thumbnail
   */
  static async createExam(examData: ExamCreationData): Promise<string> {
    try {
      // Generate thumbnail if not provided
      if (!examData.thumbnail) {
        examData.thumbnail = ThumbnailGenerationService.generateExamThumbnail({
          title: examData.title,
          description: examData.description,
          duration: examData.duration,
          difficulty: examData.difficulty,
          isPremium: examData.isPremium,
          isPaid: examData.isPaid,
          price: examData.price
        });
      }

      // Filter out undefined values and add timestamps and metadata
      const cleanExamData = Object.fromEntries(
        Object.entries(examData).filter(([_, value]) => value !== undefined)
      );

      const examToCreate: Omit<Exam, 'id'> = {
        ...cleanExamData,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
        paymentConfig: examData.isPaid ? {
          enabled: true,
          paymentLinks: [],
          paymentImages: [],
          instructions: '',
          contactInfo: {}
        } : {
          enabled: false,
          paymentLinks: [],
          paymentImages: [],
          instructions: '',
          contactInfo: {}
        }
      } as Omit<Exam, 'id'>;

      const examId = await addDoc(collection(db, 'exams'), examToCreate);
      console.log('Exam created with auto-generated thumbnail:', examId.id);
      return examId.id;
    } catch (error) {
      console.error('Error creating exam:', error);
      throw error;
    }
  }

  /**
   * Create a video with auto-generated thumbnail
   */
  static async createVideo(videoData: VideoCreationData): Promise<string> {
    try {
      // Generate thumbnail if not provided
      if (!videoData.thumbnailUrl) {
        videoData.thumbnailUrl = ThumbnailGenerationService.generateVideoThumbnail({
          title: videoData.title,
          description: videoData.description,
          duration: videoData.duration,
          isPremium: videoData.isPremium,
          isPaid: videoData.isPaid,
          price: videoData.price
        });
      }

      // Add timestamps and metadata
      const videoToCreate: Omit<Video, 'id'> = {
        ...videoData,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
        paymentConfig: videoData.isPaid ? {
          enabled: true,
          paymentLinks: [],
          paymentImages: [],
          instructions: '',
          contactInfo: {}
        } : {
          enabled: false,
          paymentLinks: [],
          paymentImages: [],
          instructions: '',
          contactInfo: {}
        }
      };

      const videoId = await addDoc(collection(db, 'videos'), videoToCreate);
      console.log('Video created with auto-generated thumbnail:', videoId.id);
      return videoId.id;
    } catch (error) {
      console.error('Error creating video:', error);
      throw error;
    }
  }

  /**
   * Create Notes with auto-generated thumbnail
   */
  static async createNotes(notesData: NotesCreationData): Promise<string> {
    try {
      // Generate thumbnail if not provided
      if (!notesData.thumbnailUrl) {
        notesData.thumbnailUrl = ThumbnailGenerationService.generateNotesThumbnail({
          title: notesData.title.english || notesData.legacyTitle || '',
          description: notesData.description.english || notesData.legacyDescription || '',
          isPremium: notesData.isPremium,
          isPaid: notesData.isPaid,
          price: notesData.price
        });
      }

      // Add timestamps and metadata
      // For Notes, we store image metadata and content information
      const notesToCreate: Omit<Notes, 'id'> = {
        // Bilingual support
        language: notesData.language,
        title: notesData.title,
        description: notesData.description,
        // Backward compatibility
        legacyTitle: notesData.legacyTitle,
        legacyDescription: notesData.legacyDescription,
        categoryId: notesData.categoryId,
        thumbnailUrl: notesData.thumbnailUrl,
        images: notesData.images,
        difficulty: notesData.difficulty,
        isPremium: notesData.isPremium,
        isPaid: notesData.isPaid,
        price: notesData.price,
        tags: notesData.tags,
        createdBy: notesData.createdBy,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
        paymentConfig: notesData.isPaid ? {
          enabled: true,
          paymentLinks: [],
          paymentImages: [],
          instructions: '',
          contactInfo: {}
        } : {
          enabled: false,
          paymentLinks: [],
          paymentImages: [],
          instructions: '',
          contactInfo: {}
        }
      };

      const notesId = await addDoc(collection(db, 'notes'), notesToCreate);
      console.log('Notes created with auto-generated thumbnail:', notesId.id);
      return notesId.id;
    } catch (error) {
      console.error('Error creating Notes:', error);
      throw error;
    }
  }



  /**
   * Create a bundle with auto-generated thumbnail
   */
  static async createBundle(bundleData: BundleCreationData): Promise<string> {
    try {
      // Generate thumbnail
      const thumbnail = ThumbnailGenerationService.generateBundleThumbnail({
        title: bundleData.title,
        description: bundleData.description,
        contentCount: bundleData.contents.length,
        price: bundleData.price
      });

      // Add timestamps and metadata
      const bundleToCreate = {
        ...bundleData,
        thumbnail,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true
      };

      const bundleId = await addDoc(collection(db, 'bundles'), bundleToCreate);
      console.log('Bundle created with auto-generated thumbnail:', bundleId.id);
      return bundleId.id;
    } catch (error) {
      console.error('Error creating bundle:', error);
      throw error;
    }
  }

  /**
   * Update content with new thumbnail
   */
  static async updateContentThumbnail(
    contentType: 'exam' | 'video' | 'notes' | 'bundle',
    contentId: string,
    contentData: any
  ): Promise<void> {
    try {
      switch (contentType) {
        case 'exam':
          await ThumbnailGenerationService.updateExamThumbnail(contentId, contentData);
          break;
        case 'video':
          await ThumbnailGenerationService.updateVideoThumbnail(contentId, contentData);
          break;
        case 'notes':
          await ThumbnailGenerationService.updateNotesThumbnail(contentId, contentData);
          break;

        case 'bundle':
          await ThumbnailGenerationService.updateBundleThumbnail(contentId, contentData);
          break;
        default:
          throw new Error(`Unsupported content type: ${contentType}`);
      }
    } catch (error) {
      console.error(`Error updating ${contentType} thumbnail:`, error);
      throw error;
    }
  }

  /**
   * Batch update thumbnails for multiple content items
   */
  static async batchUpdateThumbnails(
    items: Array<{
      type: 'exam' | 'video' | 'notes' | 'bundle';
      id: string;
      data: any;
    }>
  ): Promise<{ success: number; failed: number; errors: string[] }> {
    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[]
    };

    for (const item of items) {
      try {
        await this.updateContentThumbnail(item.type, item.id, item.data);
        results.success++;
      } catch (error) {
        results.failed++;
        results.errors.push(
          `Failed to update ${item.type} ${item.id}: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`
        );
      }
    }

    return results;
  }

  /**
   * Preview thumbnail for content without saving
   */
  static previewThumbnail(
    contentType: 'exam' | 'video' | 'notes' | 'bundle',
    data: any
  ): string {
    switch (contentType) {
      case 'exam':
        return ThumbnailGenerationService.generateExamThumbnail(data);
      case 'video':
        return ThumbnailGenerationService.generateVideoThumbnail(data);
      case 'notes':
        return ThumbnailGenerationService.generateNotesThumbnail(data);
      case 'bundle':
        return ThumbnailGenerationService.generateBundleThumbnail(data);
      default:
        throw new Error(`Unsupported content type: ${contentType}`);
    }
  }
}
