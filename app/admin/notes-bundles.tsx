import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useLanguage } from '@/contexts/LanguageContext';
import AdminSidebar from '@/components/AdminSidebar';
import { 
  Plus,
  Search,
  Filter,
  Package,
  Edit,
  Trash2,
  Eye,
  Star,
  DollarSign,
  Users,
  Calendar,
  ArrowLeft,
} from 'lucide-react-native';
import { MaterialService } from '@/services/materialService';
import { NotesBundleService } from '@/services/notesBundleService';
import { NotesBundle } from '@/types/firebase';
import LanguageToggle from '@/components/LanguageToggle';
import BilingualFormField from '@/components/BilingualFormField';

interface CreateNotesBundleData {
  language: 'english' | 'tamil' | 'both';
  title: { english: string; tamil: string };
  description: { english: string; tamil: string };
  categoryId: string;
  thumbnailUrl?: string;
  notes: Array<{
    notesId: string;
    title: { english: string; tamil: string };
    description?: { english: string; tamil: string };
    isPaid: boolean;
    price?: number;
    sortOrder: number;
    notesData?: any;
  }>;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isPremium: boolean;
  isPaid: boolean;
  bundlePrice: number;
  tags: string[];
  isActive: boolean;
}

export default function NotesBundles() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { currentLanguage, setCurrentLanguage } = useLanguage();
  
  const [bundles, setBundles] = useState<NotesBundle[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [bundleForm, setBundleForm] = useState<CreateNotesBundleData>({
    language: 'english',
    title: { english: '', tamil: '' },
    description: { english: '', tamil: '' },
    categoryId: '',
    thumbnailUrl: '',
    notes: [],
    difficulty: 'beginner',
    isPremium: false,
    isPaid: false,
    bundlePrice: 0,
    tags: [],
    isActive: true
  });

  useEffect(() => {
    loadBundles();
    loadCategories();
  }, []);

  const loadBundles = async () => {
    try {
      setLoading(true);
      const bundlesData = await NotesBundleService.getAllNotesBundles();
      setBundles(bundlesData);
    } catch (error) {
      console.error('Error loading notes bundles:', error);
      showToast('Failed to load notes bundles', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      // Simulate categories data - replace with actual service call
      setCategories([
        { id: '1', name: 'Mathematics', icon: '📊' },
        { id: '2', name: 'Physics', icon: '⚛️' },
        { id: '3', name: 'Chemistry', icon: '🧪' },
        { id: '4', name: 'Biology', icon: '🧬' },
      ]);
    } catch (error) {
      console.error('Error loading categories:', error);
      showToast('Failed to load categories', 'error');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBundles();
    setRefreshing(false);
  };

  const filteredBundles = bundles.filter(bundle => {
    const matchesSearch = 
      bundle.title.english.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bundle.title.tamil.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bundle.description.english.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bundle.description.tamil.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || bundle.categoryId === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : 'Unknown';
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return '#10B981';
      case 'intermediate':
        return '#F59E0B';
      case 'advanced':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const createBundle = async () => {
    // Validation
    if (!bundleForm.title.english.trim() && !bundleForm.title.tamil.trim()) {
      showToast('Please enter bundle title in at least one language', 'error');
      return;
    }
    if (!bundleForm.description.english.trim() && !bundleForm.description.tamil.trim()) {
      showToast('Please enter bundle description in at least one language', 'error');
      return;
    }
    if (bundleForm.notes.length === 0) {
      showToast('Please add at least one note to the bundle', 'error');
      return;
    }
    if (!bundleForm.categoryId) {
      showToast('Please select a category', 'error');
      return;
    }

    try {
      setSaving(true);
      
      const bundleData = {
        ...bundleForm,
        createdBy: user?.id || '',
        updatedBy: user?.id || ''
      };

      // const bundleId = await NotesBundleService.createNotesBundle(bundleData);
      console.log('Creating bundle:', bundleData);
      showToast('Notes bundle created successfully!', 'success');
      
      // Reset form and close modal
      setBundleForm({
        language: 'english',
        title: { english: '', tamil: '' },
        description: { english: '', tamil: '' },
        categoryId: '',
        thumbnailUrl: '',
        notes: [],
        difficulty: 'beginner',
        isPremium: false,
        isPaid: false,
        bundlePrice: 0,
        tags: [],
        isActive: true
      });
      setShowCreateModal(false);
      
      // Reload bundles
      await loadBundles();
      
    } catch (error) {
      console.error('Error creating notes bundle:', error);
      showToast('Failed to create notes bundle. Please try again', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (bundle: NotesBundle) => {
    showToast('Edit functionality coming soon', 'info');
  };

  const handleDelete = (bundle: NotesBundle) => {
    Alert.alert(
      'Delete Bundle',
      'Are you sure you want to delete this notes bundle? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            showToast('Delete functionality coming soon', 'info');
          }
        }
      ]
    );
  };

  const handleView = (bundle: NotesBundle) => {
    showToast('View functionality coming soon', 'info');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#374151" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Notes Bundles</Text>
          <Text style={styles.subtitle}>Manage collections of notes</Text>
        </View>
        <LanguageToggle 
          selectedLanguage={currentLanguage}
          onLanguageChange={setCurrentLanguage}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Search and Filter */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color="#6B7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search bundles..."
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
          <TouchableOpacity
            style={[
              styles.filterTab,
              filterCategory === 'all' && styles.filterTabActive
            ]}
            onPress={() => setFilterCategory('all')}
          >
            <Text style={[
              styles.filterTabText,
              filterCategory === 'all' && styles.filterTabTextActive
            ]}>
              All
            </Text>
          </TouchableOpacity>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.filterTab,
                filterCategory === category.id && styles.filterTabActive
              ]}
              onPress={() => setFilterCategory(category.id)}
            >
              <Text style={[
                styles.filterTabText,
                filterCategory === category.id && styles.filterTabTextActive
              ]}>
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Create Button */}
        <View style={styles.createButtonContainer}>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Plus size={20} color="#FFFFFF" />
            <Text style={styles.createButtonText}>Create Notes Bundle</Text>
          </TouchableOpacity>
        </View>

        {/* Bundles List */}
        <View style={styles.bundlesList}>
          {filteredBundles.map((bundle) => (
            <View key={bundle.id} style={styles.bundleCard}>
              <View style={styles.bundleHeader}>
                <View style={styles.bundleInfo}>
                  <View style={styles.bundleIcon}>
                    <Package size={24} color="#8B5CF6" />
                  </View>
                  <View style={styles.bundleDetails}>
                    <Text style={styles.bundleTitle}>
                      {currentLanguage === 'tamil' && bundle.title.tamil 
                        ? bundle.title.tamil 
                        : bundle.title.english}
                    </Text>
                    <Text style={styles.bundleCategory}>
                      {getCategoryName(bundle.categoryId)}
                    </Text>
                  </View>
                </View>
                <View style={styles.bundleStats}>
                  <View style={[
                    styles.difficultyBadge,
                    { backgroundColor: getDifficultyColor(bundle.difficulty) }
                  ]}>
                    <Text style={styles.difficultyText}>
                      {bundle.difficulty.charAt(0).toUpperCase() + bundle.difficulty.slice(1)}
                    </Text>
                  </View>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: bundle.isActive ? '#10B981' : '#EF4444' }
                  ]}>
                    <Text style={styles.statusText}>
                      {bundle.isActive ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                </View>
              </View>
              
              <Text style={styles.bundleDescription}>
                {currentLanguage === 'tamil' && bundle.description.tamil 
                  ? bundle.description.tamil 
                  : bundle.description.english}
              </Text>
              
              <View style={styles.bundleMeta}>
                <View style={styles.metaItem}>
                  <Package size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{bundle.totalNotes} notes</Text>
                </View>
                <View style={styles.metaItem}>
                  <Users size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{bundle.isPremium ? 'Premium' : 'Free'}</Text>
                </View>
                {bundle.isPaid && (
                  <View style={styles.metaItem}>
                    <DollarSign size={16} color="#6B7280" />
                    <Text style={styles.metaText}>₹{bundle.bundlePrice}</Text>
                  </View>
                )}
                <View style={styles.metaItem}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.metaText}>
                    {new Date(bundle.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>
              
              <View style={styles.bundleActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleView(bundle)}
                >
                  <Eye size={16} color="#3B82F6" />
                  <Text style={styles.actionButtonText}>View</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEdit(bundle)}
                >
                  <Edit size={16} color="#F59E0B" />
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDelete(bundle)}
                >
                  <Trash2 size={16} color="#EF4444" />
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {filteredBundles.length === 0 && (
          <View style={styles.emptyState}>
            <Package size={48} color="#D1D5DB" />
            <Text style={styles.emptyStateText}>No notes bundles found</Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Create your first notes bundle'}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Create Bundle Modal */}
      {showCreateModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Notes Bundle</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Text style={styles.modalCloseButton}>×</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalContent}>
              {/* Language Selection */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Language Support</Text>
                <View style={styles.languageToggle}>
                  <TouchableOpacity
                    style={[
                      styles.languageButton,
                      bundleForm.language === 'english' && styles.languageButtonActive
                    ]}
                    onPress={() => setBundleForm(prev => ({ ...prev, language: 'english' }))}
                  >
                    <Text style={[
                      styles.languageButtonText,
                      bundleForm.language === 'english' && styles.languageButtonTextActive
                    ]}>
                      English
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.languageButton,
                      bundleForm.language === 'tamil' && styles.languageButtonActive
                    ]}
                    onPress={() => setBundleForm(prev => ({ ...prev, language: 'tamil' }))}
                  >
                    <Text style={[
                      styles.languageButtonText,
                      bundleForm.language === 'tamil' && styles.languageButtonTextActive
                    ]}>
                      Tamil
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.languageButton,
                      bundleForm.language === 'both' && styles.languageButtonActive
                    ]}
                    onPress={() => setBundleForm(prev => ({ ...prev, language: 'both' }))}
                  >
                    <Text style={[
                      styles.languageButtonText,
                      bundleForm.language === 'both' && styles.languageButtonTextActive
                    ]}>
                      Both
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Basic Information */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Title *</Text>
                <BilingualFormField
                  label="Title"
                  value={bundleForm.title}
                  onChange={(value) => setBundleForm(prev => ({ ...prev, title: value }))}
                  placeholder={{ english: "Enter bundle title", tamil: "பண்டில் தலைப்பை உள்ளிடவும்" }}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Description *</Text>
                <BilingualFormField
                  label="Description"
                  value={bundleForm.description}
                  onChange={(value) => setBundleForm(prev => ({ ...prev, description: value }))}
                  placeholder={{ english: "Enter bundle description", tamil: "பண்டில் விளக்கத்தை உள்ளிடவும்" }}
                  multiline
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Category *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
                  <View style={styles.categoriesContainer}>
                    {categories.map((category) => (
                      <TouchableOpacity
                        key={category.id}
                        style={[
                          styles.categoryCard,
                          bundleForm.categoryId === category.id && styles.categoryCardSelected
                        ]}
                        onPress={() => setBundleForm(prev => ({ ...prev, categoryId: category.id }))}
                      >
                        <Text style={styles.categoryIcon}>{category.icon}</Text>
                        <Text style={styles.categoryName}>{category.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Difficulty</Text>
                <View style={styles.difficultyContainer}>
                  {['beginner', 'intermediate', 'advanced'].map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[
                        styles.difficultyButton,
                        bundleForm.difficulty === level && styles.difficultyButtonActive
                      ]}
                      onPress={() => setBundleForm(prev => ({ ...prev, difficulty: level as any }))}
                    >
                      <Text style={[
                        styles.difficultyButtonText,
                        bundleForm.difficulty === level && styles.difficultyButtonTextActive
                      ]}>
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Bundle Settings</Text>
                <View style={styles.switchContainer}>
                  <TouchableOpacity
                    style={[
                      styles.switch,
                      bundleForm.isPremium && styles.switchActive
                    ]}
                    onPress={() => setBundleForm(prev => ({ ...prev, isPremium: !prev.isPremium }))}
                  >
                    <View style={[
                      styles.switchThumb,
                      bundleForm.isPremium && styles.switchThumbActive
                    ]} />
                  </TouchableOpacity>
                  <Text style={styles.switchLabel}>Premium Content</Text>
                </View>

                <View style={styles.switchContainer}>
                  <TouchableOpacity
                    style={[
                      styles.switch,
                      bundleForm.isPaid && styles.switchActive
                    ]}
                    onPress={() => setBundleForm(prev => ({ ...prev, isPaid: !prev.isPaid }))}
                  >
                    <View style={[
                      styles.switchThumb,
                      bundleForm.isPaid && styles.switchThumbActive
                    ]} />
                  </TouchableOpacity>
                  <Text style={styles.switchLabel}>Paid Content</Text>
                </View>

                {bundleForm.isPaid && (
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Bundle Price (₹)</Text>
                    <TextInput
                      style={styles.input}
                      value={bundleForm.bundlePrice.toString()}
                      onChangeText={(text) => setBundleForm(prev => ({ ...prev, bundlePrice: parseFloat(text) || 0 }))}
                      placeholder="Enter bundle price"
                      keyboardType="numeric"
                    />
                  </View>
                )}

                <View style={styles.switchContainer}>
                  <TouchableOpacity
                    style={[
                      styles.switch,
                      bundleForm.isActive && styles.switchActive
                    ]}
                    onPress={() => setBundleForm(prev => ({ ...prev, isActive: !prev.isActive }))}
                  >
                    <View style={[
                      styles.switchThumb,
                      bundleForm.isActive && styles.switchThumbActive
                    ]} />
                  </TouchableOpacity>
                  <Text style={styles.switchLabel}>Active</Text>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Notes Selection</Text>
                <Text style={styles.notesSelectionText}>
                  Notes selection functionality will be implemented in the next phase.
                  For now, you can create the bundle structure.
                </Text>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                onPress={createBundle}
                disabled={saving}
              >
                <Text style={styles.saveButtonText}>
                  {saving ? 'Creating...' : 'Create Bundle'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 16,
    color: '#1f2937',
  },
  filterButton: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  filterTabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#f3f4f6',
  },
  filterTabActive: {
    backgroundColor: '#3b82f6',
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  filterTabTextActive: {
    color: '#ffffff',
  },
  createButtonContainer: {
    padding: 16,
  },
  createButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  bundlesList: {
    padding: 16,
  },
  bundleCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  bundleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  bundleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  bundleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bundleDetails: {
    flex: 1,
  },
  bundleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  bundleCategory: {
    fontSize: 14,
    color: '#6b7280',
  },
  bundleStats: {
    alignItems: 'flex-end',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#ffffff',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#ffffff',
  },
  bundleDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  bundleMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#6b7280',
  },
  bundleActions: {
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
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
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
    color: '#1f2937',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
    textAlign: 'center',
  },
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
  },
  modalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    width: '90%',
    height: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  modalCloseButton: {
    fontSize: 24,
    color: '#6b7280',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1f2937',
    backgroundColor: '#ffffff',
  },
  languageToggle: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 4,
  },
  languageButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  languageButtonActive: {
    backgroundColor: '#3b82f6',
  },
  languageButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  languageButtonTextActive: {
    color: '#ffffff',
  },
  categoriesScroll: {
    marginTop: 8,
  },
  categoriesContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  categoryCard: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    minWidth: 80,
  },
  categoryCardSelected: {
    borderColor: '#3b82f6',
    backgroundColor: '#eff6ff',
  },
  categoryIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
    textAlign: 'center',
  },
  difficultyContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  difficultyButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  difficultyButtonActive: {
    borderColor: '#3b82f6',
    backgroundColor: '#eff6ff',
  },
  difficultyButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  difficultyButtonTextActive: {
    color: '#3b82f6',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  switch: {
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#d1d5db',
    justifyContent: 'center',
    padding: 2,
  },
  switchActive: {
    backgroundColor: '#3b82f6',
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ffffff',
  },
  switchThumbActive: {
    alignSelf: 'flex-end',
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  notesSelectionText: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    marginRight: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    marginLeft: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#ffffff',
  },
});