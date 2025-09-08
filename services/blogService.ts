import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc,
  query, 
  where, 
  orderBy, 
  limit as limitQuery,
  increment
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { BlogPost, User, PushNotification } from '@/types/firebase';
import { AuthService } from './authService';
import { NotificationService } from './notificationService';

export class BlogService {
  
  static async createBlogPost(blogData: {
    title: string;
    content: string;
    summary: string;
    isPinned: boolean;
    isPublished: boolean;
    tags: string[];
  }): Promise<string> {
    try {
      const currentUser = await AuthService.getCurrentUser();
      if (!currentUser) {
        throw new Error('Not authenticated');
      }

      // Calculate estimated reading time (average 200 words per minute)
      const wordCount = blogData.content.split(/\s+/).length;
      const readTime = Math.max(1, Math.ceil(wordCount / 200));

      const blogPost: Omit<BlogPost, 'id'> = {
        title: blogData.title,
        content: blogData.content,
        summary: blogData.summary,
        isPinned: blogData.isPinned,
        isPublished: blogData.isPublished,
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: blogData.isPublished ? new Date() : undefined,
        createdBy: currentUser.id,
        authorName: currentUser.displayName,
        readTime,
        tags: blogData.tags,
        views: 0,
        notificationSent: false
      };

      const docRef = await addDoc(collection(db, 'blogPosts'), blogPost);
      
      // Send push notification for published posts
      if (blogData.isPublished) {
        await this.sendBlogNotification(docRef.id, blogPost);
      }

      return docRef.id;
    } catch (error) {
      console.error('Error creating blog post:', error);
      throw error;
    }
  }

  static async updateBlogPost(
    blogId: string, 
    updates: Partial<BlogPost>
  ): Promise<void> {
    try {
      const currentUser = await AuthService.getCurrentUser();
      if (!currentUser) {
        throw new Error('Not authenticated');
      }

      // Get the current blog post
      const blogRef = doc(db, 'blogPosts', blogId);
      const blogDoc = await getDoc(blogRef);
      
      if (!blogDoc.exists()) {
        throw new Error('Blog post not found');
      }

      const currentBlog = blogDoc.data() as BlogPost;
      
      // Check if user has permission to edit
      if (currentBlog.createdBy !== currentUser.id && !AuthService.hasPermission(currentUser, 'manage_content')) {
        throw new Error('Insufficient permissions to edit this blog post');
      }

      // Recalculate reading time if content changed
      if (updates.content) {
        const wordCount = updates.content.split(/\s+/).length;
        updates.readTime = Math.max(1, Math.ceil(wordCount / 200));
      }

      const updateData = {
        ...updates,
        updatedAt: new Date(),
        ...(updates.isPublished && !currentBlog.isPublished && { publishedAt: new Date() })
      };

      await updateDoc(blogRef, updateData);

      // Send notification if blog is being published for the first time
      if (updates.isPublished && !currentBlog.isPublished && !currentBlog.notificationSent) {
        const updatedBlog = { ...currentBlog, ...updateData };
        await this.sendBlogNotification(blogId, updatedBlog as BlogPost);
      }
    } catch (error) {
      console.error('Error updating blog post:', error);
      throw error;
    }
  }

  static async deleteBlogPost(blogId: string): Promise<void> {
    try {
      const currentUser = await AuthService.getCurrentUser();
      if (!currentUser) {
        throw new Error('Not authenticated');
      }

      // Get the blog post to check permissions
      const blogRef = doc(db, 'blogPosts', blogId);
      const blogDoc = await getDoc(blogRef);
      
      if (!blogDoc.exists()) {
        throw new Error('Blog post not found');
      }

      const blogData = blogDoc.data() as BlogPost;
      
      // Check permissions
      if (blogData.createdBy !== currentUser.id && !AuthService.hasPermission(currentUser, 'manage_content')) {
        throw new Error('Insufficient permissions to delete this blog post');
      }

      await deleteDoc(blogRef);
    } catch (error) {
      console.error('Error deleting blog post:', error);
      throw error;
    }
  }

  static async getAllBlogPosts(): Promise<BlogPost[]> {
    try {
      const q = query(
        collection(db, 'blogPosts'),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const blogPosts: BlogPost[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        blogPosts.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          publishedAt: data.publishedAt?.toDate ? data.publishedAt.toDate() : data.publishedAt
        } as BlogPost);
      });
      
      return blogPosts;
    } catch (error) {
      console.error('Error getting blog posts:', error);
      return [];
    }
  }

  static async getPublishedBlogPosts(limit?: number): Promise<BlogPost[]> {
    try {
      let q = query(
        collection(db, 'blogPosts'),
        where('isPublished', '==', true),
        orderBy('publishedAt', 'desc')
      );

      if (limit) {
        q = query(q, limitQuery(limit));
      }
      
      const querySnapshot = await getDocs(q);
      const blogPosts: BlogPost[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        blogPosts.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          publishedAt: data.publishedAt?.toDate ? data.publishedAt.toDate() : data.publishedAt
        } as BlogPost);
      });
      
      return blogPosts;
    } catch (error) {
      console.error('Error getting published blog posts:', error);
      return [];
    }
  }

  static async getPinnedBlogPosts(): Promise<BlogPost[]> {
    try {
      // First, try the optimized query with index
      const q = query(
        collection(db, 'blogPosts'),
        where('isPublished', '==', true),
        where('isPinned', '==', true),
        orderBy('publishedAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const blogPosts: BlogPost[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        blogPosts.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          publishedAt: data.publishedAt?.toDate ? data.publishedAt.toDate() : data.publishedAt
        } as BlogPost);
      });
      
      return blogPosts;
    } catch (error: any) {
      console.error('Error getting pinned blog posts:', error);
      
      // If the error is about missing index, fall back to a simpler query
      if (error.message && error.message.includes('index')) {
        console.log('Falling back to simple query due to missing index');
        try {
          // Fallback: Get all published posts and filter in memory
          const fallbackQuery = query(
            collection(db, 'blogPosts'),
            where('isPublished', '==', true)
          );
          
          const fallbackSnapshot = await getDocs(fallbackQuery);
          const fallbackPosts: BlogPost[] = [];
          
          fallbackSnapshot.forEach((doc) => {
            const data = doc.data();
            if (data.isPinned) {
              fallbackPosts.push({
                ...data,
                id: doc.id,
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
                updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
                publishedAt: data.publishedAt?.toDate ? data.publishedAt.toDate() : data.publishedAt
              } as BlogPost);
            }
          });
          
          // Sort by publishedAt in memory
          return fallbackPosts.sort((a, b) => {
            const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
            const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
            return dateB - dateA;
          });
        } catch (fallbackError) {
          console.error('Fallback query also failed:', fallbackError);
          return [];
        }
      }
      
      return [];
    }
  }

  static async getBlogPost(blogId: string): Promise<BlogPost | null> {
    try {
      const blogRef = doc(db, 'blogPosts', blogId);
      const blogDoc = await getDoc(blogRef);
      
      if (blogDoc.exists()) {
        const data = blogDoc.data();
        return {
          ...data,
          id: blogDoc.id,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          publishedAt: data.publishedAt?.toDate ? data.publishedAt.toDate() : data.publishedAt
        } as BlogPost;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting blog post:', error);
      return null;
    }
  }

  static async incrementViews(blogId: string): Promise<void> {
    try {
      const blogRef = doc(db, 'blogPosts', blogId);
      await updateDoc(blogRef, {
        views: increment(1)
      });
    } catch (error) {
      console.error('Error incrementing blog views:', error);
      // Don't throw error for view tracking failures
    }
  }

  static async togglePin(blogId: string): Promise<void> {
    try {
      const currentUser = await AuthService.getCurrentUser();
      if (!currentUser || !AuthService.hasPermission(currentUser, 'manage_content')) {
        throw new Error('Insufficient permissions');
      }

      const blogRef = doc(db, 'blogPosts', blogId);
      const blogDoc = await getDoc(blogRef);
      
      if (!blogDoc.exists()) {
        throw new Error('Blog post not found');
      }

      const blogData = blogDoc.data() as BlogPost;
      await updateDoc(blogRef, {
        isPinned: !blogData.isPinned,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error toggling blog pin:', error);
      throw error;
    }
  }

  private static async sendBlogNotification(blogId: string, blogPost: BlogPost): Promise<void> {
    try {
      // Don't send duplicate notifications
      if (blogPost.notificationSent) {
        return;
      }

      const notificationData = {
        title: blogPost.isPinned ? `📌 ${blogPost.title}` : `📝 ${blogPost.title}`,
        body: blogPost.summary || `New blog post by ${blogPost.authorName}`,
        data: {
          type: 'blog_post',
          blogId: blogId,
          url: `/blog/${blogId}`
        },
        targetAudience: 'all' as const,
        relatedContentId: blogId,
        relatedContentType: 'blog' as const
      };

      // Send the notification
      await NotificationService.sendPushNotification(notificationData);

      // Mark notification as sent
      const blogRef = doc(db, 'blogPosts', blogId);
      await updateDoc(blogRef, {
        notificationSent: true
      });
    } catch (error) {
      console.error('Error sending blog notification:', error);
      // Don't throw error for notification failures
    }
  }

  static async getBlogsByTag(tag: string): Promise<BlogPost[]> {
    try {
      const q = query(
        collection(db, 'blogPosts'),
        where('isPublished', '==', true),
        where('tags', 'array-contains', tag),
        orderBy('publishedAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const blogPosts: BlogPost[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        blogPosts.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(data.updatedAt),
          publishedAt: data.publishedAt?.toDate ? data.publishedAt.toDate() : data.publishedAt
        } as BlogPost);
      });
      
      return blogPosts;
    } catch (error) {
      console.error('Error getting blogs by tag:', error);
      return [];
    }
  }

  static async searchBlogs(searchTerm: string): Promise<BlogPost[]> {
    try {
      // Note: This is a basic search. For production, consider using Algolia or similar
      const allBlogs = await this.getPublishedBlogPosts();
      
      const searchTermLower = searchTerm.toLowerCase();
      return allBlogs.filter(blog => 
        blog.title.toLowerCase().includes(searchTermLower) ||
        blog.content.toLowerCase().includes(searchTermLower) ||
        blog.summary.toLowerCase().includes(searchTermLower) ||
        blog.tags.some(tag => tag.toLowerCase().includes(searchTermLower))
      );
    } catch (error) {
      console.error('Error searching blogs:', error);
      return [];
    }
  }
}