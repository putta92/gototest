import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, FileText, Clock, Trash2, Eye } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

interface ReadLaterItem {
  id: string;
  pdfId: string;
  pdfTitle: string;
  addedAt: Date;
  lastReadPage?: number;
}

export default function ReadLater() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [readLaterItems, setReadLaterItems] = useState<ReadLaterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadReadLaterItems();
  }, []);

  const loadReadLaterItems = async () => {
    try {
      setLoading(true);
      // For now, we'll show a placeholder
      // TODO: Implement proper read later functionality
      setReadLaterItems([]);
    } catch (error) {
      console.error('Error loading read later items:', error);
      showToast('Error loading read later items', 'error');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReadLaterItems();
    setRefreshing(false);
  };

  const handleRemoveFromReadLater = async (itemId: string) => {
    try {
      // TODO: Implement proper removal
      showToast('Removed from read later', 'success');
      setReadLaterItems(prev => prev.filter(item => item.id !== itemId));
    } catch (error) {
      console.error('Error removing from read later:', error);
      showToast('Error removing from read later', 'error');
    }
  };

  const handleOpenPDF = (item: ReadLaterItem) => {
            router.push(`/notes-viewer/${item.notesId}?title=${encodeURIComponent(item.notesTitle)}` as any);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#DC2626" />
          <Text style={styles.loadingText}>Loading read later items...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Read Later</Text>
          <Text style={styles.headerSubtitle}>
            {readLaterItems.length} item{readLaterItems.length !== 1 ? 's' : ''}
          </Text>
        </View>
      </View>

      {/* Content */}
      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {readLaterItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Clock size={64} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>No items in read later</Text>
            <Text style={styles.emptySubtitle}>
              PDFs you save for later reading will appear here
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              onPress={() => router.push('/recruitment-titles')}
            >
              <Text style={styles.browseButtonText}>Browse Materials</Text>
            </TouchableOpacity>
          </View>
        ) : (
          readLaterItems.map((item) => (
            <View key={item.id} style={styles.itemCard}>
              <View style={styles.itemIcon}>
                <FileText size={24} color="#DC2626" />
              </View>
              
              <View style={styles.itemContent}>
                <Text style={styles.itemTitle} numberOfLines={2}>
                  {item.pdfTitle}
                </Text>
                <Text style={styles.itemDate}>
                  Added {item.addedAt.toLocaleDateString()}
                </Text>
                {item.lastReadPage && (
                  <Text style={styles.itemProgress}>
                    Last read: Page {item.lastReadPage}
                  </Text>
                )}
              </View>
              
              <View style={styles.itemActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleOpenPDF(item)}
                >
                  <Eye size={20} color="#2563EB" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleRemoveFromReadLater(item.id)}
                >
                  <Trash2 size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
    fontFamily: 'Inter-Medium',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Inter-Regular',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6B7280',
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  browseButton: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter-Medium',
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  itemDate: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Inter-Regular',
    marginBottom: 2,
  },
  itemProgress: {
    fontSize: 14,
    color: '#059669',
    fontFamily: 'Inter-Medium',
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
  },
});
