import { FirestoreService } from './firestoreService';
import { HeroBanner } from '@/types/firebase';
import { storage } from '@/config/firebase';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

export class HeroBannerService {
  private static collection = 'heroBanners';

  // Get all active hero banners ordered by order field
  static async getActiveBanners(): Promise<HeroBanner[]> {
    try {
      const banners = await FirestoreService.getAll<HeroBanner>(this.collection);
      return banners
        .filter((banner: any) => banner.isActive)
        .sort((a: any, b: any) => a.order - b.order);
    } catch (error) {
      console.error('Error fetching active hero banners:', error);
      return [];
    }
  }

  // Get all hero banners (for admin)
  static async getAllBanners(): Promise<HeroBanner[]> {
    try {
      const banners = await FirestoreService.getAll<HeroBanner>(this.collection);
      return banners
        .sort((a: any, b: any) => a.order - b.order);
    } catch (error) {
      console.error('Error fetching all hero banners:', error);
      return [];
    }
  }

  // Get single hero banner by ID
  static async getBannerById(id: string): Promise<HeroBanner | null> {
    try {
      const banner = await FirestoreService.get<HeroBanner>(this.collection, id);
      if (!banner) return null;

      return {
        ...banner,
        createdAt: banner.createdAt?.toDate ? banner.createdAt.toDate() : new Date(banner.createdAt),
        updatedAt: banner.updatedAt?.toDate ? banner.updatedAt.toDate() : new Date(banner.updatedAt),
      };
    } catch (error) {
      console.error('Error fetching hero banner:', error);
      return null;
    }
  }

  // Create new hero banner
  static async createBanner(bannerData: Omit<HeroBanner, 'id' | 'createdAt' | 'updatedAt'>, imageFile?: File): Promise<string | null> {
    try {
      let imageUrl = bannerData.imageUrl;

      // Upload image if provided
      if (imageFile) {
        const imageUrlResult = await this.uploadImage(imageFile);
        if (!imageUrlResult) {
          throw new Error('Failed to upload image');
        }
        imageUrl = imageUrlResult;
      }

      const newBanner: Omit<HeroBanner, 'id'> = {
        ...bannerData,
        imageUrl,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const docRef = await FirestoreService.create(this.collection, newBanner);
      return docRef.id;
    } catch (error) {
      console.error('Error creating hero banner:', error);
      return null;
    }
  }

  // Update hero banner
  static async updateBanner(id: string, bannerData: Partial<HeroBanner>, imageFile?: File): Promise<boolean> {
    try {
      let imageUrl = bannerData.imageUrl;

      // Upload new image if provided
      if (imageFile) {
        const imageUrlResult = await this.uploadImage(imageFile);
        if (!imageUrlResult) {
          throw new Error('Failed to upload image');
        }
        imageUrl = imageUrlResult;
      }

      const updateData: Partial<HeroBanner> = {
        ...bannerData,
        ...(imageUrl && { imageUrl }),
        updatedAt: new Date(),
      };

      await FirestoreService.update(this.collection, id, updateData);
      return true;
    } catch (error) {
      console.error('Error updating hero banner:', error);
      return false;
    }
  }

  // Delete hero banner
  static async deleteBanner(id: string): Promise<boolean> {
    try {
      // Get banner to delete image from storage
      const banner = await this.getBannerById(id);
      if (banner?.imageUrl) {
        await this.deleteImage(banner.imageUrl);
      }

      await FirestoreService.delete(this.collection, id);
      return true;
    } catch (error) {
      console.error('Error deleting hero banner:', error);
      return false;
    }
  }

  // Toggle banner active status
  static async toggleBannerStatus(id: string, isActive: boolean): Promise<boolean> {
    try {
      await FirestoreService.update(this.collection, id, {
        isActive,
        updatedAt: new Date(),
      });
      return true;
    } catch (error) {
      console.error('Error toggling banner status:', error);
      return false;
    }
  }

  // Reorder banners
  static async reorderBanners(bannerOrders: { id: string; order: number }[]): Promise<boolean> {
    try {
      const updatePromises = bannerOrders.map(({ id, order }) =>
        FirestoreService.update(this.collection, id, {
          order,
          updatedAt: new Date(),
        })
      );

      await Promise.all(updatePromises);
      return true;
    } catch (error) {
      console.error('Error reordering banners:', error);
      return false;
    }
  }

  // Upload image to Firebase Storage
  private static async uploadImage(file: File): Promise<string | null> {
    try {
      const timestamp = Date.now();
      const fileName = `hero-banners/${timestamp}_${file.name}`;
      const storageRef = ref(storage, fileName);
      
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      return downloadURL;
    } catch (error) {
      console.error('Error uploading image:', error);
      return null;
    }
  }

  // Delete image from Firebase Storage
  private static async deleteImage(imageUrl: string): Promise<boolean> {
    try {
      const imageRef = ref(storage, imageUrl);
      await deleteObject(imageRef);
      return true;
    } catch (error) {
      console.error('Error deleting image:', error);
      return false;
    }
  }

  // Get next order number for new banner
  static async getNextOrder(): Promise<number> {
    try {
      const banners = await this.getAllBanners();
      if (banners.length === 0) return 1;
      
      const maxOrder = Math.max(...banners.map(banner => banner.order));
      return maxOrder + 1;
    } catch (error) {
      console.error('Error getting next order:', error);
      return 1;
    }
  }
}
