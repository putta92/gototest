import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { ArrowLeft, Bookmark, Share2, Download, Edit, Trash2 } from 'lucide-react-native';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove, Timestamp } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { Notes, User } from '@/types/firebase';
import Watermark from '@/components/Watermark';
import { useLanguage } from '@/contexts/LanguageContext';
import { getLocalizedTextWithFallback } from '@/utils/bilingualMigration';
import ContentLanguageToggle from '@/components/ContentLanguageToggle';

// Interface for raw Firestore data with Timestamps
interface NotesWithTimestamps extends Omit<Notes, 'createdAt' | 'updatedAt' | 'readingProgress'> {
  createdAt: Timestamp;
  updatedAt: Timestamp;
  readingProgress?: {
    [userId: string]: {
      lastReadAt: Timestamp;
      bookmarks: string[];
      notes: Array<{
        id: string;
        section: string;
        text: string;
        note: string;
        createdAt: Timestamp;
      }>;
    };
  };
}

export default function NotesViewer() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const { currentLanguage } = useLanguage();
  
  const [notes, setNotes] = useState<Notes | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [notesList, setNotesList] = useState<Array<{
    id: string;
    section: string;
    text: string;
    note: string;
    createdAt: Date;
  }>>([]);

  useEffect(() => {
    if (id) {
      loadNotes();
    }
  }, [id]);

  // Check if this is a new image-based note and redirect if needed
  useEffect(() => {
    if (notes && notes.images && notes.images.length > 0) {
      // This is a new image-based note - redirect to the image viewer
      router.replace(`/html-viewer/${id}` as any);
    }
  }, [notes, id, router]);

  const loadNotes = async () => {
    try {
      setLoading(true);
      const notesDoc = await getDoc(doc(db, 'notes', id as string));
      
      if (notesDoc.exists()) {
        const notesData = notesDoc.data() as NotesWithTimestamps;
        
        // Convert Timestamps to Dates
        const convertedNotes: Notes = {
          ...notesData,
          createdAt: notesData.createdAt.toDate(),
          updatedAt: notesData.updatedAt.toDate(),
          readingProgress: notesData.readingProgress ? 
            Object.keys(notesData.readingProgress).reduce((acc, userId) => ({
              ...acc,
              [userId]: {
                ...notesData.readingProgress![userId],
                lastReadAt: notesData.readingProgress![userId].lastReadAt.toDate(),
                notes: notesData.readingProgress![userId].notes.map(note => ({
                  ...note,
                  createdAt: note.createdAt.toDate()
                }))
              }
            }), {}) : undefined
        };
        
        setNotes(convertedNotes);
        
        // Check if this is a new image-based note or old HTML note
        if (convertedNotes.images && convertedNotes.images.length > 0) {
          // This is a new image-based note - redirect to the image viewer
          router.replace(`/html-viewer/${id}` as any);
          return;
        }
        
        // Load user's reading progress
        if (user && convertedNotes.readingProgress?.[user.id]) {
          const userProgress = convertedNotes.readingProgress[user.id];
          setBookmarks(userProgress.bookmarks || []);
          setNotesList(userProgress.notes || []);
        }
      } else {
        setError('Notes not found');
      }
    } catch (err) {
      console.error('Error loading notes:', err);
      setError('Failed to load notes');
    } finally {
      setLoading(false);
    }
  };

  const toggleBookmark = async (section: string) => {
    if (!user || !notes) return;
    
    try {
      const isBookmarked = bookmarks.includes(section);
      const newBookmarks = isBookmarked 
        ? bookmarks.filter(b => b !== section)
        : [...bookmarks, section];
      
      setBookmarks(newBookmarks);
      
      // Update Firestore
      const notesRef = doc(db, 'notes', notes.id);
      const userProgressPath = `readingProgress.${user.id}`;
      
      await updateDoc(notesRef, {
        [`${userProgressPath}.bookmarks`]: newBookmarks,
        [`${userProgressPath}.lastReadAt`]: Timestamp.now()
      });
      
      showToast(
        isBookmarked ? 'Bookmark removed' : 'Bookmark added',
        isBookmarked ? 'info' : 'success'
      );
    } catch (err) {
      console.error('Error updating bookmark:', err);
      showToast('Failed to update bookmark', 'error');
    }
  };

  const addNote = async (section: string, text: string, note: string) => {
    if (!user || !notes) return;
    
    try {
      const newNote = {
        id: Date.now().toString(),
        section,
        text,
        note,
        createdAt: new Date()
      };
      
      const updatedNotes = [...notesList, newNote];
      setNotesList(updatedNotes);
      
      // Update Firestore
      const notesRef = doc(db, 'notes', notes.id);
      const userProgressPath = `readingProgress.${user.id}`;
      
      await updateDoc(notesRef, {
        [`${userProgressPath}.notes`]: updatedNotes.map(n => ({
          ...n,
          createdAt: Timestamp.fromDate(n.createdAt)
        })),
        [`${userProgressPath}.lastReadAt`]: Timestamp.now()
      });
      
      showToast('Note added successfully', 'success');
    } catch (err) {
      console.error('Error adding note:', err);
      showToast('Failed to add note', 'error');
    }
  };

  const shareNotes = () => {
    if (Platform.OS === 'web') {
      navigator.share?.({
        title: notes?.title || 'Notes',
        text: notes?.description || 'Check out these notes',
        url: window.location.href
      }).catch(() => {
        // Fallback to copying URL
        navigator.clipboard.writeText(window.location.href);
        showToast('URL copied to clipboard', 'success');
      });
    } else {
      // For mobile, you can implement native sharing
      showToast('Sharing not available on mobile', 'info');
    }
  };

  const goBackToItems = () => {
    // Navigate back to the materials/items page
    router.back();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Loading notes...</Text>
      </View>
    );
  }

  if (error || !notes) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error || 'Notes not found'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadNotes}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goBackToItems} style={styles.backButton}>
          <ArrowLeft size={24} color="#1f2937" />
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>
            {getLocalizedTextWithFallback(notes, currentLanguage)}
          </Text>
          <Text style={styles.headerSubtitle}>
            {notes.categoryId} • {notes.isPremium ? 'Premium' : 'Free'}
          </Text>
          <ContentLanguageToggle 
            contentLanguage={notes.language || 'english'} 
            style={styles.languageToggle}
          />
        </View>
        
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={shareNotes} style={styles.actionButton}>
            <Share2 size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Description */}
        {notes.description && (
          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionText}>{notes.description}</Text>
          </View>
        )}

        {/* Content Information */}
        <View style={styles.htmlContainer}>
          <View style={styles.noContentContainer}>
            <Text style={styles.noContentText}>
              Notes System Updated
            </Text>
            <Text style={styles.noContentSubtext}>
              This notes entry was created with the old HTML system. 
              New notes are created with images and are displayed in a modern viewer.
            </Text>
            <TouchableOpacity 
              style={styles.htmlViewerButton}
              onPress={() => {
                // Navigate to the dedicated HTML viewer
                router.push(`/html-viewer/${id}` as any);
              }}
            >
              <Text style={styles.htmlViewerButtonText}>View Notes</Text>
            </TouchableOpacity>
          </View>
          
          {/* Watermark for HTML Content */}
          <Watermark 
            user={user} 
            position="bottom-right"
            opacity={0.6}
            fontSize={14}
            rotation={0}
            color="rgba(0, 0, 0, 0.6)"
            backgroundColor="rgba(255, 255, 255, 0.2)"
          />
        </View>

        {/* Tags */}
        {notes.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            <Text style={styles.tagsTitle}>Tags:</Text>
            <View style={styles.tagsList}>
              {notes.tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Created by {notes.createdBy} • {notes.createdAt.toLocaleDateString()}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 8,
  },
  headerContent: {
    flex: 1,
    marginLeft: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  descriptionContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  descriptionText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
  htmlContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  noContentContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  noContentText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },
  noContentSubtext: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  htmlViewerButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  htmlViewerButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tagsContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tagsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },
  tagsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#e0e7ff',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#a78bfa',
  },
  tagText: {
    fontSize: 14,
    color: '#4f46e5',
    fontWeight: 'bold',
  },
  footer: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  footerText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6b7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#dc2626',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  languageToggle: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
});

