import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { AdminContentService, AdminContentItem } from '@/services/adminContentService';
import {
  Plus,
  Search,
  Filter,
  BookOpen,
  Video,
  FileText,
  Package,
  Edit,
  Trash2,
  Eye,
  ClipboardList,
  MessageSquare,
} from 'lucide-react-native';

// Using AdminContentItem from the service

export default function ContentManagement() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [content, setContent] = useState<AdminContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'exam' | 'video' | 'notes' | 'bundle' | 'mockTest' | 'blog'>('all');
  const [showContentTypeModal, setShowContentTypeModal] = useState(false);

  const loadContent = async () => {
    try {
      setLoading(true);
      const allContent = await AdminContentService.getAllContent();
      console.log('Loaded content:', allContent.length, allContent);
      setContent(allContent);
    } catch (error) {
      console.error('Error loading content:', error);
      showToast('Failed to load content', 'error');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadContent();
    setRefreshing(false);
  };

  const handleContentTypeSelection = (contentType: string) => {
    setShowContentTypeModal(false);
    switch (contentType) {
      case 'exam':
        router.push('/admin/create-exam' as any);
        break;
      case 'video':
        router.push('/admin/create-video' as any);
        break;
      case 'notes':
        router.push('/admin/create-notes' as any);
        break;
      case 'bundle':
        router.push('/admin/create-bundle' as any);
        break;
      case 'mockTest':
        router.push('/admin/create-mock-test' as any);
        break;
      case 'blog':
        router.push('/admin/create-blog' as any);
        break;
      default:
        showToast('Invalid content type selected', 'error');
    }
  };

  useEffect(() => {
    loadContent();
  }, []);

  const filteredContent = content.filter(item => {
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || item.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'exam':
        return BookOpen;
      case 'video':
        return Video;
      case 'notes':
        return FileText;
      case 'bundle':
        return Package;
      case 'mockTest':
        return ClipboardList;
      case 'blog':
        return MessageSquare;
      default:
        return BookOpen;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'exam':
        return '#3B82F6';
      case 'video':
        return '#EF4444';
      case 'notes':
        return '#10B981';
      case 'bundle':
        return '#8B5CF6';
      case 'mockTest':
        return '#F59E0B';
      case 'blog':
        return '#06B6D4';
      default:
        return '#6B7280';
    }
  };

  const handleEdit = (item: AdminContentItem) => {
    // Navigate to edit page based on type
    switch (item.type) {
      case 'exam':
        router.push('/admin/create-exam' as any);
        break;
      case 'video':
        router.push('/admin/videos' as any);
        break;
      case 'notes':
        router.push('/admin/create-notes' as any);
        break;
      case 'bundle':
        router.push('/admin/bundles' as any);
        break;
      case 'mockTest':
        router.push('/admin/mock-tests' as any);
        break;
      case 'blog':
        router.push('/admin/blog' as any);
        break;
      default:
        showToast('Edit functionality coming soon', 'info');
    }
  };

  const handleDelete = async (item: AdminContentItem) => {
    try {
      await AdminContentService.deleteContent(item.type as any, item.id);
      showToast('Content deleted successfully', 'success');
      loadContent(); // Reload the content list
    } catch (error) {
      console.error('Error deleting content:', error);
      showToast('Failed to delete content', 'error');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Content Management</Text>
            <Text style={styles.subtitle}>Manage all your educational content</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowContentTypeModal(true)}
          >
            <Plus size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Add Content</Text>
          </TouchableOpacity>
        </View>

        {/* Search and Filter */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color="#6B7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search content..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity style={styles.filterButton}>
            <Filter size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterTabs}>
          {[
            { key: 'all', label: 'All' },
            { key: 'exam', label: 'Exams' },
            { key: 'video', label: 'Videos' },
            { key: 'notes', label: 'Notes' },
            { key: 'bundle', label: 'Bundles' },
            { key: 'mockTest', label: 'Mock Tests' },
            { key: 'blog', label: 'Blog' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.filterTab,
                filterType === tab.key && styles.filterTabActive
              ]}
              onPress={() => setFilterType(tab.key as any)}
            >
              <Text style={[
                styles.filterTabText,
                filterType === tab.key && styles.filterTabTextActive
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content List */}
        <View style={styles.contentList}>
          {filteredContent.map((item) => {
            const IconComponent = getTypeIcon(item.type);
            const iconColor = getTypeColor(item.type);
            
            return (
              <View key={item.id} style={styles.contentCard}>
                <View style={styles.contentHeader}>
                  <View style={styles.contentInfo}>
                    <View style={[styles.typeIcon, { backgroundColor: `${iconColor}15` }]}>
                      <IconComponent size={20} color={iconColor} />
                    </View>
                    <View style={styles.contentDetails}>
                      <Text style={styles.contentTitle}>{item.title}</Text>
                      <Text style={styles.contentCategory}>{item.category}</Text>
                    </View>
                  </View>
                  <View style={styles.contentStats}>
                    <Text style={styles.viewsText}>{item.views} views</Text>
                    <View style={[
                      styles.statusBadge,
                      { backgroundColor: item.isActive ? '#10B981' : '#EF4444' }
                    ]}>
                      <Text style={styles.statusText}>
                        {item.isActive ? 'Active' : 'Inactive'}
                      </Text>
                    </View>
                  </View>
                </View>
                
                <View style={styles.contentActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleEdit(item)}
                  >
                    <Edit size={16} color="#3B82F6" />
                    <Text style={styles.actionButtonText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => showToast('Preview coming soon', 'info')}
                  >
                    <Eye size={16} color="#6B7280" />
                    <Text style={styles.actionButtonText}>Preview</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleDelete(item)}
                  >
                    <Trash2 size={16} color="#EF4444" />
                    <Text style={styles.actionButtonText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

        {filteredContent.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No content found</Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Create your first piece of content'}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Content Type Selection Modal - Outside ScrollView for proper positioning */}
      {showContentTypeModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Content Type</Text>
            <Text style={styles.modalSubtitle}>Choose the type of content you want to create</Text>
            
            <View style={styles.contentTypeGrid}>
              <TouchableOpacity
                style={styles.contentTypeCard}
                onPress={() => handleContentTypeSelection('exam')}
              >
                <ClipboardList size={32} color="#3B82F6" />
                <Text style={styles.contentTypeTitle}>Exam</Text>
                <Text style={styles.contentTypeDescription}>Create quizzes and assessments</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.contentTypeCard}
                onPress={() => handleContentTypeSelection('video')}
              >
                <Video size={32} color="#EF4444" />
                <Text style={styles.contentTypeTitle}>Video</Text>
                <Text style={styles.contentTypeDescription}>Upload educational videos</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.contentTypeCard}
                onPress={() => handleContentTypeSelection('notes')}
              >
                <FileText size={32} color="#10B981" />
                <Text style={styles.contentTypeTitle}>Notes</Text>
                <Text style={styles.contentTypeDescription}>Create study materials</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.contentTypeCard}
                onPress={() => handleContentTypeSelection('bundle')}
              >
                <Package size={32} color="#F59E0B" />
                <Text style={styles.contentTypeTitle}>Bundle</Text>
                <Text style={styles.contentTypeDescription}>Group related content</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.contentTypeCard}
                onPress={() => handleContentTypeSelection('mockTest')}
              >
                <BookOpen size={32} color="#8B5CF6" />
                <Text style={styles.contentTypeTitle}>Mock Test</Text>
                <Text style={styles.contentTypeDescription}>Practice tests and exams</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.contentTypeCard}
                onPress={() => handleContentTypeSelection('blog')}
              >
                <MessageSquare size={32} color="#EC4899" />
                <Text style={styles.contentTypeTitle}>Blog</Text>
                <Text style={styles.contentTypeDescription}>Write articles and posts</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowContentTypeModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 24,
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 16,
    color: '#1F2937',
  },
  filterButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  filterTabs: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#F3F4F6',
  },
  filterTabActive: {
    backgroundColor: '#3B82F6',
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  contentList: {
    padding: 24,
  },
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  contentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  typeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  contentDetails: {
    flex: 1,
  },
  contentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  contentCategory: {
    fontSize: 14,
    color: '#6B7280',
  },
  contentStats: {
    alignItems: 'flex-end',
  },
  viewsText: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  contentActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    padding: 48,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  // Modal styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    width: '100%',
    height: '100%',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    margin: 20,
    maxWidth: 500,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  contentTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
  },
  contentTypeCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    minWidth: 140,
    flex: 1,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  contentTypeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 12,
    marginBottom: 4,
  },
  contentTypeDescription: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 16,
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
});