import { Notes } from '@/types/firebase';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

export interface LocalNotesData {
  title: string;
  description: string;
  categoryId: string;
  htmlContent: string;
  notesFilePath: string;
  originalFileName: string;
  thumbnailUrl: string;
  isPremium: boolean;
  isPaid: boolean;
  price: number;
  tags: string[];
  createdBy: string;
}

export class LocalNotesService {
  // Store HTML content in memory for web platform
  private static webNotesStorage = new Map<string, string>();
  
  // For web platform, we'll simulate file system operations
  private static webNotesFolder = '/notes';
  
  // ACTUAL FILE SYSTEM PATH for saving HTML files
  private static getActualNotesDirectory(): string {
    if (Platform.OS === 'web') {
      // For web, we'll use a virtual path but also try to save to actual file system
      return '/notes';
    } else {
      // For React Native, use the actual documents directory
      const documentsDir = FileSystem.documentDirectory;
      if (!documentsDir) {
        throw new Error('Documents directory not available');
      }
      return `${documentsDir}notes`;
    }
  }
  
  // Get the actual storage path for the current platform
  private static getStoragePath(fileName: string): string {
    const notesDir = this.getActualNotesDirectory();
    return `${notesDir}/${fileName}`;
  }
  
  // Ensure the notes directory exists
  private static async ensureNotesDirectory(): Promise<void> {
    if (Platform.OS === 'web') {
      // For web, we can't create actual directories, but we can ensure localStorage is ready
      return;
    } else {
      const notesDir = this.getActualNotesDirectory();
      try {
        const dirInfo = await FileSystem.getInfoAsync(notesDir);
        if (!dirInfo.exists) {
          await FileSystem.makeDirectoryAsync(notesDir, { intermediates: true });
          console.log('Created notes directory:', notesDir);
        }
      } catch (error) {
        console.error('Error creating notes directory:', error);
        throw new Error(`Failed to create notes directory: ${notesDir}`);
      }
    }
  }

  /**
   * Save HTML notes to local file system
   */
  static async saveNotesToLocal(notesData: LocalNotesData): Promise<string> {
    try {
      // Create a unique filename
      const timestamp = Date.now();
      const sanitizedTitle = notesData.title.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
      const fileName = `${timestamp}_${sanitizedTitle}.html`;
      
      // Ensure the notes directory exists
      await this.ensureNotesDirectory();
      
      // Get the storage path
      const filePath = this.getStoragePath(fileName);
      console.log('Generated file path:', filePath);
      console.log('Platform:', Platform.OS);
      console.log('Notes directory:', this.getActualNotesDirectory());
      
      if (Platform.OS === 'web') {
        // Web implementation - store in memory and localStorage
        this.webNotesStorage.set(filePath, notesData.htmlContent);
        
        // Also store in localStorage for persistence
        try {
          localStorage.setItem(`notes_${fileName}`, notesData.htmlContent);
          localStorage.setItem(`notes_metadata_${fileName}`, JSON.stringify({
            title: notesData.title,
            description: notesData.description,
            categoryId: notesData.categoryId,
            originalFileName: notesData.originalFileName,
            thumbnailUrl: notesData.thumbnailUrl,
            isPremium: notesData.isPremium,
            isPaid: notesData.isPaid,
            price: notesData.price,
            tags: notesData.tags,
            createdBy: notesData.createdBy,
            createdAt: new Date().toISOString(),
            filePath: filePath
          }));
        } catch (localStorageError) {
          console.warn('localStorage not available, using memory only:', localStorageError);
        }
        
        console.log('Web: Notes stored in memory and localStorage:', filePath);
        console.log('Content length:', notesData.htmlContent.length);
        
        // Try to save to project directory as well (for development)
        try {
          await this.saveToProjectDirectory(fileName, notesData.htmlContent);
        } catch (projectDirError) {
          console.log('Could not save to project directory (expected on web):', projectDirError);
        }
        
      } else {
        // React Native implementation - save to actual file system
        try {
          // Write the HTML file to the actual file system
          await FileSystem.writeAsStringAsync(filePath, notesData.htmlContent);
          console.log('React Native: Notes saved to file system:', filePath);
          console.log('Content length:', notesData.htmlContent.length);
          
          // Verify the file was created
          const fileInfo = await FileSystem.getInfoAsync(filePath);
          if (fileInfo.exists) {
            console.log('File successfully created and verified:', filePath);
          } else {
            throw new Error('File was not created successfully');
          }
        } catch (fileError) {
          console.error('Error writing to file system:', fileError);
          const errorMessage = fileError instanceof Error ? fileError.message : 'Unknown error';
          throw new Error(`Failed to write HTML file: ${errorMessage}`);
        }
      }
      
      return filePath;
    } catch (error) {
      console.error('Error saving notes to local:', error);
      throw new Error('Failed to save notes to local file system');
    }
  }

  /**
   * Load HTML notes from local file system
   */
  static async loadNotesFromLocal(filePath: string): Promise<string> {
    try {
      console.log('Loading notes from local path:', filePath);
      
      if (Platform.OS === 'web') {
        // Web implementation - load from memory or localStorage
        let htmlContent = this.webNotesStorage.get(filePath);
        
        if (!htmlContent) {
          // Try to load from localStorage
          try {
            const fileName = filePath.split('/').pop();
            if (fileName) {
              const storedContent = localStorage.getItem(`notes_${fileName}`);
              if (storedContent) {
                htmlContent = storedContent;
              }
            }
          } catch (localStorageError) {
            console.warn('localStorage not available:', localStorageError);
          }
        }
        
        if (!htmlContent) {
          throw new Error(`Notes not found in storage: ${filePath}`);
        }
        
        console.log('Web: Notes loaded from storage, length:', htmlContent.length);
        return htmlContent;
        
      } else {
        // React Native implementation - try multiple path resolution strategies
        let htmlContent: string | null = null;
        let resolvedPath = filePath;
        
        // Strategy 1: Try the original path
        try {
          const fileInfo = await FileSystem.getInfoAsync(resolvedPath);
          if (fileInfo.exists) {
            htmlContent = await FileSystem.readAsStringAsync(resolvedPath);
            console.log('React Native: File loaded from original path, length:', htmlContent.length);
            return htmlContent;
          }
        } catch (error) {
          console.log('Strategy 1 failed:', error);
        }
        
        // Strategy 2: Try to extract filename and resolve to local storage
        try {
          const fileName = filePath.split('/').pop();
          if (fileName) {
            const documentsDir = FileSystem.documentDirectory;
            if (documentsDir) {
              resolvedPath = `${documentsDir}notes/${fileName}`;
              const fileInfo = await FileSystem.getInfoAsync(resolvedPath);
              if (fileInfo.exists) {
                htmlContent = await FileSystem.readAsStringAsync(resolvedPath);
                console.log('React Native: File loaded from resolved path, length:', htmlContent.length);
                return htmlContent;
              }
            }
          }
        } catch (error) {
          console.log('Strategy 2 failed:', error);
        }
        
        // Strategy 3: Try to load from web storage if available (for testing)
        try {
          const fileName = filePath.split('/').pop();
          if (fileName) {
            // Check if we have this in memory (might happen in development)
            const memoryContent = this.webNotesStorage.get(filePath);
            if (memoryContent) {
              console.log('React Native: Content loaded from memory (development mode), length:', memoryContent.length);
              return memoryContent;
            }
          }
        } catch (error) {
          console.log('Strategy 3 failed:', error);
        }
        
        throw new Error(`File not found after trying multiple strategies: ${filePath}`);
      }
    } catch (error) {
      console.error('Error loading notes from local:', error);
      throw new Error('Failed to load notes from local file system');
    }
  }

  /**
   * Check if notes file exists locally
   */
  static async notesFileExists(filePath: string): Promise<boolean> {
    try {
      console.log('Checking if notes file exists:', filePath);
      
      if (Platform.OS === 'web') {
        // Web implementation - check memory and localStorage
        if (this.webNotesStorage.has(filePath)) {
          return true;
        }
        
        try {
          const fileName = filePath.split('/').pop();
          if (fileName) {
            return localStorage.getItem(`notes_${fileName}`) !== null;
          }
        } catch (localStorageError) {
          console.warn('localStorage not available:', localStorageError);
        }
        
        return false;
      } else {
        // React Native implementation - try multiple path resolution strategies
        // Strategy 1: Try the original path
        try {
          const fileInfo = await FileSystem.getInfoAsync(filePath);
          if (fileInfo.exists) {
            return true;
          }
        } catch (error) {
          console.log('Strategy 1 failed:', error);
        }
        
        // Strategy 2: Try to extract filename and resolve to local storage
        try {
          const fileName = filePath.split('/').pop();
          if (fileName) {
            const documentsDir = FileSystem.documentDirectory;
            if (documentsDir) {
              const resolvedPath = `${documentsDir}notes/${fileName}`;
              const fileInfo = await FileSystem.getInfoAsync(resolvedPath);
              if (fileInfo.exists) {
                return true;
              }
            }
          }
        } catch (error) {
          console.log('Strategy 2 failed:', error);
        }
        
        return false;
      }
    } catch (error) {
      console.error('Error checking notes file existence:', error);
      return false;
    }
  }

  /**
   * Get notes file info (size, last modified, etc.)
   */
  static async getNotesFileInfo(filePath: string): Promise<{
    size: number;
    lastModified: Date;
    exists: boolean;
  }> {
    try {
      console.log('Getting notes file info:', filePath);
      
      if (Platform.OS === 'web') {
        // Web implementation - get from memory or localStorage
        let htmlContent = this.webNotesStorage.get(filePath);
        
        if (!htmlContent) {
                  try {
          const fileName = filePath.split('/').pop();
          if (fileName) {
            const storedContent = localStorage.getItem(`notes_${fileName}`);
            if (storedContent) {
              htmlContent = storedContent;
            }
          }
        } catch (localStorageError) {
          console.warn('localStorage not available:', localStorageError);
        }
        }
        
        if (!htmlContent) {
          return {
            size: 0,
            lastModified: new Date(),
            exists: false
          };
        }
        
        return {
          size: htmlContent.length,
          lastModified: new Date(),
          exists: true
        };
      } else {
        // React Native implementation
        const fileInfo = await FileSystem.getInfoAsync(filePath);
        if (!fileInfo.exists) {
          return {
            size: 0,
            lastModified: new Date(),
            exists: false
          };
        }
        
        // Handle file info properties safely
        return {
          size: 0, // FileInfo doesn't guarantee size property
          lastModified: new Date(),
          exists: true
        };
      }
    } catch (error) {
      console.error('Error getting notes file info:', error);
      throw new Error('Failed to get notes file info');
    }
  }

  /**
   * List all notes files in the local directory
   */
  static async listNotesFiles(): Promise<Array<{
    name: string;
    path: string;
    size: number;
    lastModified: Date;
    metadata?: any;
  }>> {
    try {
      if (Platform.OS === 'web') {
        // Web implementation - list from memory and localStorage
        const files: Array<{
          name: string;
          path: string;
          size: number;
          lastModified: Date;
          metadata?: any;
        }> = [];
        
        // Add files from memory
        this.webNotesStorage.forEach((content, path) => {
          const name = path.split('/').pop() || 'unknown.html';
          files.push({
            name,
            path,
            size: content.length,
            lastModified: new Date()
          });
        });
        
        // Add files from localStorage
        try {
          for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('notes_') && !key.startsWith('notes_metadata_')) {
              const fileName = key.replace('notes_', '');
              const content = localStorage.getItem(key);
              const metadataKey = `notes_metadata_${fileName}`;
              const metadata = localStorage.getItem(metadataKey);
              
              if (content) {
                files.push({
                  name: fileName,
                  path: `${this.webNotesFolder}/${fileName}`,
                  size: content.length,
                  lastModified: new Date(),
                  metadata: metadata ? JSON.parse(metadata) : undefined
                });
              }
            }
          }
        } catch (localStorageError) {
          console.warn('localStorage not available:', localStorageError);
        }
        
        return files;
      } else {
        // React Native implementation
        const documentsDir = FileSystem.documentDirectory;
        if (!documentsDir) {
          return [];
        }
        
        const notesDir = `${documentsDir}notes`;
        const dirInfo = await FileSystem.getInfoAsync(notesDir);
        if (!dirInfo.exists) {
          return [];
        }
        
        const files = await FileSystem.readDirectoryAsync(notesDir);
        const fileInfos = await Promise.all(
          files.map(async (fileName) => {
            const filePath = `${notesDir}/${fileName}`;
            const fileInfo = await FileSystem.getInfoAsync(filePath);
            return {
              name: fileName,
              path: filePath,
              size: 0, // FileInfo doesn't guarantee size property
              lastModified: new Date()
            };
          })
        );
        
        return fileInfos;
      }
    } catch (error) {
      console.error('Error listing notes files:', error);
      return [];
    }
  }

  /**
   * Clear all stored notes (useful for testing)
   */
  static clearAllNotes(): void {
    if (Platform.OS === 'web') {
      this.webNotesStorage.clear();
      
      // Clear localStorage
      try {
            for (let i = localStorage.length - 1; i >= 0; i--) {
              const key = localStorage.key(i);
              if (key && (key.startsWith('notes_') || key.startsWith('notes_metadata_'))) {
                localStorage.removeItem(key);
              }
            }
          } catch (localStorageError) {
            console.warn('localStorage not available:', localStorageError);
          }
      
      console.log('Web: All notes cleared from memory and localStorage');
    }
  }

  /**
   * Create a downloadable HTML file for web users
   */
  static createDownloadableFile(fileName: string, htmlContent: string): void {
    if (Platform.OS === 'web') {
      try {
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        console.log('✅ Downloadable file created:', fileName);
      } catch (error) {
        console.error('Error creating downloadable file:', error);
      }
    }
  }

  /**
   * Save HTML file to the actual project notes directory (F:\GotoTest\notes)
   * This is a special function for development/testing purposes
   */
  static async saveToProjectDirectory(fileName: string, htmlContent: string): Promise<string> {
    try {
      console.log('Attempting to save to project directory...');
      
      if (Platform.OS === 'web') {
        // For web, we can't access the file system directly, but we can try to download the file
        console.log('Web platform: Cannot directly save to project directory');
        console.log('Consider downloading the file manually');
        return `/notes/${fileName}`;
      } else {
        // For React Native, try to save to the project directory if possible
        try {
          // First, try to save to the app's documents directory
          const documentsDir = FileSystem.documentDirectory;
          if (documentsDir) {
            const notesDir = `${documentsDir}notes`;
            const filePath = `${notesDir}/${fileName}`;
            
            // Ensure directory exists
            const dirInfo = await FileSystem.getInfoAsync(notesDir);
            if (!dirInfo.exists) {
              await FileSystem.makeDirectoryAsync(notesDir, { intermediates: true });
            }
            
            // Save the file
            await FileSystem.writeAsStringAsync(filePath, htmlContent);
            
            // Verify the file was created
            const fileInfo = await FileSystem.getInfoAsync(filePath);
            if (fileInfo.exists) {
              console.log('✅ File successfully saved to app documents:', filePath);
              console.log('📁 To access this file, check your app\'s documents directory');
              console.log('📱 On Android: /data/data/[package]/files/notes/');
              console.log('📱 On iOS: /var/mobile/Containers/Data/Application/[id]/Documents/notes/');
              return filePath;
            }
          }
        } catch (error) {
          console.error('Error saving to app documents:', error);
        }
        
        // If we can't save to app documents, at least store in memory
        console.log('⚠️ Could not save to file system, storing in memory only');
        this.webNotesStorage.set(`/notes/${fileName}`, htmlContent);
        return `/notes/${fileName}`;
      }
    } catch (error) {
      console.error('Error saving to project directory:', error);
      throw new Error('Failed to save to project directory');
    }
  }

  /**
   * Debug function to list all storage contents
   */
  static debugStorage(): void {
    console.log('=== LocalNotesService Debug ===');
    console.log('Platform:', Platform.OS);
    
    if (Platform.OS === 'web') {
      console.log('Web Notes Storage (Memory):', this.webNotesStorage.size, 'files');
      this.webNotesStorage.forEach((content, path) => {
        console.log(`  ${path}: ${content.length} chars`);
      });
      
      console.log('localStorage Notes:');
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.startsWith('notes_') || key.startsWith('notes_metadata_'))) {
            console.log(`  ${key}: ${localStorage.getItem(key)?.length || 0} chars`);
          }
        }
      } catch (error) {
        console.log('  localStorage not accessible:', error);
      }
    } else {
      console.log('React Native - checking file system...');
      this.listNotesFiles().then(files => {
        console.log('Files in notes directory:', files.length);
        files.forEach(file => {
          console.log(`  ${file.name}: ${file.path}`);
        });
      }).catch(error => {
        console.log('Error listing files:', error);
      });
    }
    console.log('=== End Debug ===');
  }

  /**
   * Delete a specific notes file
   */
  static async deleteNotesFile(filePath: string): Promise<boolean> {
    try {
      if (Platform.OS === 'web') {
        // Remove from memory
        this.webNotesStorage.delete(filePath);
        
        // Remove from localStorage
        try {
          const fileName = filePath.split('/').pop();
          if (fileName) {
            localStorage.removeItem(`notes_${fileName}`);
            localStorage.removeItem(`notes_metadata_${fileName}`);
          }
        } catch (localStorageError) {
          console.warn('localStorage not available:', localStorageError);
        }
        
        return true;
      } else {
        // React Native implementation
        const fileInfo = await FileSystem.getInfoAsync(filePath);
        if (fileInfo.exists) {
          await FileSystem.deleteAsync(filePath);
          return true;
        }
        return false;
      }
    } catch (error) {
      console.error('Error deleting notes file:', error);
      return false;
    }
  }
}
