import { doc, updateDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '@/config/firebase';

export interface ThumbnailColors {
  primary: string;
  secondary: string;
  accent: string;
  text: string;
}

export interface ThumbnailConfig {
  contentType: 'exam' | 'video' | 'notes' | 'bundle';
  title: string;
  subtitle?: string;
  duration?: string;
  difficulty?: string;
  contentCount?: number;
  isPremium?: boolean;
  isPaid?: boolean;
  price?: number;
  author?: string;
}

export class ThumbnailGenerationService {
  // Color schemes for different content types
  private static readonly colorSchemes: Record<string, ThumbnailColors> = {
    exam: {
      primary: '#3B82F6',    // Blue
      secondary: '#1E40AF',  // Dark Blue
      accent: '#60A5FA',     // Light Blue
      text: '#FFFFFF'
    },
    video: {
      primary: '#EF4444',    // Red
      secondary: '#DC2626',  // Dark Red
      accent: '#F87171',     // Light Red
      text: '#FFFFFF'
    },
    notes: {
      primary: '#10B981',    // Green
      secondary: '#059669',  // Dark Green
      accent: '#34D399',     // Light Green
      text: '#FFFFFF'
    },
    
    bundle: {
      primary: '#8B5CF6',    // Purple
      secondary: '#7C3AED',  // Dark Purple
      accent: '#A78BFA',     // Light Purple
      text: '#FFFFFF'
    }
  };

  // Icon mappings for content types
  private static readonly icons = {
    exam: '📝',
    video: '🎥',
    notes: '📝',
    
    bundle: '📦'
  };

  /**
   * Truncate text to fit within thumbnail
   */
  private static truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) {
      return text;
    }
    return text.substring(0, maxLength - 3) + '...';
  }

  /**
   * Generate SVG thumbnail as data URL
   */
  static generateThumbnail(config: ThumbnailConfig): string {
    const colors = this.colorSchemes[config.contentType];
    const icon = this.icons[config.contentType];
    
    const width = 300;
    const height = 200;
    
    // Create gradient definition
    const gradientId = `gradient-${config.contentType}`;
    
    let badgeContent = '';
    if (config.isPaid && config.price) {
      badgeContent = `<rect x="220" y="15" width="65" height="25" rx="12" fill="#F59E0B"/>
                     <text x="252" y="30" text-anchor="middle" fill="white" font-size="12" font-weight="bold">$${config.price}</text>`;
    } else if (config.isPremium) {
      badgeContent = `<rect x="230" y="15" width="55" height="25" rx="12" fill="#F59E0B"/>
                     <text x="257" y="30" text-anchor="middle" fill="white" font-size="12" font-weight="bold">PRO</text>`;
    }

    let metaInfo = '';
    const baseY = config.subtitle ? 175 : 165;
    switch (config.contentType) {
      case 'exam':
        if (config.duration) {
          metaInfo = `<text x="20" y="${baseY}" fill="${colors.text}" font-size="11" opacity="0.9">⏱️ ${config.duration}</text>`;
        }
        if (config.difficulty) {
          metaInfo += `<text x="150" y="${baseY}" fill="${colors.text}" font-size="11" opacity="0.9">📊 ${config.difficulty}</text>`;
        }
        break;
      case 'video':
        if (config.duration) {
          metaInfo = `<text x="20" y="${baseY}" fill="${colors.text}" font-size="11" opacity="0.9">▶️ ${config.duration}</text>`;
        }
        break;
      case 'notes':
        metaInfo = `<text x="20" y="${baseY}" fill="${colors.text}" font-size="11" opacity="0.9">📝 Notes</text>`;
        break;
      case 'bundle':
        if (config.contentCount) {
          metaInfo = `<text x="20" y="${baseY}" fill="${colors.text}" font-size="11" opacity="0.9">📦 ${config.contentCount} items</text>`;
        }
        break;
    }

    const svg = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${gradientId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:${colors.primary};stop-opacity:1" />
            <stop offset="100%" style="stop-color:${colors.secondary};stop-opacity:1" />
          </linearGradient>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(0,0,0,0.3)"/>
          </filter>
        </defs>
        
        <!-- Background -->
        <rect width="100%" height="100%" fill="url(#${gradientId})" rx="12"/>
        
        <!-- Decorative pattern -->
        <circle cx="250" cy="50" r="40" fill="${colors.accent}" opacity="0.2"/>
        <circle cx="280" cy="150" r="30" fill="${colors.accent}" opacity="0.15"/>
        <circle cx="20" cy="30" r="20" fill="${colors.accent}" opacity="0.1"/>
        
        <!-- Main icon -->
        <text x="250" y="70" text-anchor="middle" font-size="36" opacity="0.8">${icon}</text>
        
        <!-- Content type label -->
        <rect x="15" y="15" width="80" height="25" rx="12" fill="rgba(255,255,255,0.2)"/>
        <text x="55" y="30" text-anchor="middle" fill="${colors.text}" font-size="12" font-weight="bold" font-family="Arial, sans-serif">${config.contentType.toUpperCase()}</text>
        
        <!-- Premium/Paid badge -->
        ${badgeContent}
        
        <!-- Title Background -->
        <rect x="10" y="110" width="280" height="50" rx="8" fill="rgba(0,0,0,0.1)"/>
        
        <!-- Title -->
        <text x="20" y="130" fill="${colors.text}" font-size="18" font-weight="bold" font-family="Arial, sans-serif">${this.truncateText(config.title, 32)}</text>
        
        <!-- Subtitle if provided -->
        ${config.subtitle ? `<text x="20" y="150" fill="${colors.text}" font-size="12" opacity="0.9" font-family="Arial, sans-serif">${this.truncateText(config.subtitle, 40)}</text>` : ''}
        
        <!-- Meta information -->
        ${metaInfo.replace(/font-size="11"/g, 'font-size="11" font-family="Arial, sans-serif"')}
      </svg>
    `;

    // Convert SVG to data URL
    const encodedSvg = encodeURIComponent(svg);
    return `data:image/svg+xml,${encodedSvg}`;
  }

  /**
   * Generate thumbnail for exam
   */
  static generateExamThumbnail(exam: {
    title: string;
    description?: string;
    duration: number;
    difficulty: string;
    isPremium?: boolean;
    isPaid?: boolean;
    price?: number;
  }): string {
    return this.generateThumbnail({
      contentType: 'exam',
      title: exam.title,
      subtitle: exam.description,
      duration: `${exam.duration} min`,
      difficulty: exam.difficulty,
      isPremium: exam.isPremium,
      isPaid: exam.isPaid,
      price: exam.price
    });
  }

  /**
   * Generate thumbnail for video
   */
  static generateVideoThumbnail(video: {
    title: string;
    description?: string;
    duration: number;
    isPremium?: boolean;
    isPaid?: boolean;
    price?: number;
  }): string {
    const hours = Math.floor(video.duration / 3600);
    const minutes = Math.floor((video.duration % 3600) / 60);
    const seconds = video.duration % 60;
    
    let durationStr = '';
    if (hours > 0) {
      durationStr = `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    } else {
      durationStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    return this.generateThumbnail({
      contentType: 'video',
      title: video.title,
      subtitle: video.description,
      duration: durationStr,
      isPremium: video.isPremium,
      isPaid: video.isPaid,
      price: video.price
    });
  }

  /**
   * Generate thumbnail for Notes
   */
  static generateNotesThumbnail(notes: {
    title: string;
    description?: string;
    isPremium?: boolean;
    isPaid?: boolean;
    price?: number;
  }): string {
    return this.generateThumbnail({
      contentType: 'notes',
      title: notes.title,
      subtitle: notes.description,
      isPremium: notes.isPremium,
      isPaid: notes.isPaid,
      price: notes.price
    });
  }



  /**
   * Generate thumbnail for bundle
   */
  static generateBundleThumbnail(bundle: {
    title: string;
    description?: string;
    contentCount: number;
    price?: number;
  }): string {
    return this.generateThumbnail({
      contentType: 'bundle',
      title: bundle.title,
      subtitle: bundle.description,
      contentCount: bundle.contentCount,
      isPaid: true,
      price: bundle.price
    });
  }

  /**
   * Update existing exam with generated thumbnail
   */
  static async updateExamThumbnail(examId: string, examData: any): Promise<void> {
    try {
      const thumbnail = this.generateExamThumbnail({
        title: examData.title,
        description: examData.description,
        duration: examData.duration,
        difficulty: examData.difficulty,
        isPremium: examData.isPremium,
        isPaid: examData.isPaid,
        price: examData.price
      });

      const examRef = doc(db, 'exams', examId);
      await updateDoc(examRef, { 
        thumbnail,
        thumbnailGenerated: true,
        thumbnailGeneratedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating exam thumbnail:', error);
      throw error;
    }
  }

  /**
   * Update existing video with generated thumbnail
   */
  static async updateVideoThumbnail(videoId: string, videoData: any): Promise<void> {
    try {
      const thumbnail = this.generateVideoThumbnail({
        title: videoData.title,
        description: videoData.description,
        duration: videoData.duration,
        isPremium: videoData.isPremium,
        isPaid: videoData.isPaid,
        price: videoData.price
      });

      const videoRef = doc(db, 'videos', videoId);
      await updateDoc(videoRef, { 
        thumbnailUrl: thumbnail,
        thumbnailGenerated: true,
        thumbnailGeneratedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating video thumbnail:', error);
      throw error;
    }
  }

    /**
   * Update existing Notes with generated thumbnail
   */
  static async updateNotesThumbnail(notesId: string, notesData: any): Promise<void> {
    try {
      const thumbnail = this.generateNotesThumbnail({
        title: notesData.title,
        description: notesData.description,
        isPremium: notesData.isPremium,
        isPaid: notesData.isPaid,
        price: notesData.price
      });

      const notesRef = doc(db, 'notes', notesId);
      await updateDoc(notesRef, {
        thumbnailUrl: thumbnail,
        thumbnailGenerated: true,
        thumbnailGeneratedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating Notes thumbnail:', error);
      throw error;
    }
  }



  /**
   * Update existing bundle with generated thumbnail
   */
  static async updateBundleThumbnail(bundleId: string, bundleData: any): Promise<void> {
    try {
      const thumbnail = this.generateBundleThumbnail({
        title: bundleData.title,
        description: bundleData.description,
        contentCount: bundleData.contents?.length || 0,
        price: bundleData.price
      });

      const bundleRef = doc(db, 'bundles', bundleId);
      await updateDoc(bundleRef, { 
        thumbnail,
        thumbnailGenerated: true,
        thumbnailGeneratedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating bundle thumbnail:', error);
      throw error;
    }
  }

  /**
   * Generate thumbnails for all existing content (migration function)
   */
  static async generateThumbnailsForExistingContent(): Promise<{
    success: number;
    failed: number;
    details: { type: string; id: string; error?: string }[];
  }> {
    const results = {
      success: 0,
      failed: 0,
      details: [] as { type: string; id: string; error?: string }[]
    };

    try {
      // Process exams
      console.log('Generating thumbnails for exams...');
      const examsSnapshot = await getDocs(collection(db, 'exams'));
      for (const doc of examsSnapshot.docs) {
        try {
          const data = doc.data();
          await this.updateExamThumbnail(doc.id, data);
          results.success++;
          results.details.push({ type: 'exam', id: doc.id });
        } catch (error) {
          results.failed++;
          results.details.push({ 
            type: 'exam', 
            id: doc.id, 
            error: error instanceof Error ? error.message : 'Unknown error' 
          });
        }
      }

      // Process videos
      console.log('Generating thumbnails for videos...');
      const videosSnapshot = await getDocs(collection(db, 'videos'));
      for (const doc of videosSnapshot.docs) {
        try {
          const data = doc.data();
          await this.updateVideoThumbnail(doc.id, data);
          results.success++;
          results.details.push({ type: 'video', id: doc.id });
        } catch (error) {
          results.failed++;
          results.details.push({ 
            type: 'video', 
            id: doc.id, 
            error: error instanceof Error ? error.message : 'Unknown error' 
          });
        }
      }

      // Process Notes
      console.log('Generating thumbnails for Notes...');
      const notesSnapshot = await getDocs(collection(db, 'notes'));
      for (const doc of notesSnapshot.docs) {
        try {
          const data = doc.data();
          await this.updateNotesThumbnail(doc.id, data);
          results.success++;
          results.details.push({ type: 'notes', id: doc.id });
        } catch (error) {
          results.failed++;
          results.details.push({ 
            type: 'notes', 
            id: doc.id, 
            error: error instanceof Error ? error.message : 'Unknown error' 
          });
        }
      }

      // Process bundles
      console.log('Generating thumbnails for bundles...');
      const bundlesSnapshot = await getDocs(collection(db, 'bundles'));
      for (const doc of bundlesSnapshot.docs) {
        try {
          const data = doc.data();
          await this.updateBundleThumbnail(doc.id, data);
          results.success++;
          results.details.push({ type: 'bundle', id: doc.id });
        } catch (error) {
          results.failed++;
          results.details.push({ 
            type: 'bundle', 
            id: doc.id, 
            error: error instanceof Error ? error.message : 'Unknown error' 
          });
        }
      }

      console.log(`Thumbnail generation completed. Success: ${results.success}, Failed: ${results.failed}`);
      return results;

    } catch (error) {
      console.error('Error in thumbnail generation process:', error);
      throw error;
    }
  }

  /**
   * Preview thumbnail without saving (for testing)
   */
  static previewThumbnail(config: ThumbnailConfig): string {
    return this.generateThumbnail(config);
  }
}
