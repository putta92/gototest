import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import {
  Plus,
  Search,
  Filter,
  Image as ImageIcon,
  Edit,
  Trash2,
  Eye,
  Calendar,
  ExternalLink,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react-native';

interface HeroBanner {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  linkUrl?: string;
  isActive: boolean;
  priority: number; // Higher number = higher priority
  startDate?: Date;
  endDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  clicks: number;
  views: number;
}

export default function HeroBannerManagement() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

  const loadBanners = async () => {
    try {
      setLoading(true);
      // Simulate API call - replace with actual data fetching
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setBanners([
        {
          id: '1',
          title: 'Welcome to Our Platform',
          description: 'Discover amazing educational content and resources',
          imageUrl: 'https://example.com/banner1.jpg',
          linkUrl: '/courses',
          isActive: true,
          priority: 1,
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          createdAt: new Date(),
          updatedAt: new Date(),
          clicks: 1250,
          views: 5600,
        },
        {
          id: '2',
          title: 'New Course Available',
          description: 'Check out our latest mathematics course',
          imageUrl: 'https://example.com/banner2.jpg',
          linkUrl: '/courses/mathematics',
          isActive: true,
          priority: 2,
          startDate: new Date(),
          endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
          createdAt: new Date(),
          updatedAt: new Date(),
          clicks: 890,
          views: 3200,
        },
        {
          id: '3',
          title: 'Special Offer',
          description: 'Get 50% off on premium courses',
          imageUrl: 'https://example.com/banner3.jpg',
          linkUrl: '/offers',
          isActive: false,
          priority: 3,
          startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
          endDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
          createdAt: new Date(),
          updatedAt: new Date(),
          clicks: 2100,
          views: 8900,
        },
      ]);
    } catch (error) {
      console.error('Error loading hero banners:', error);
      showToast('Failed to load hero banners', 'error');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBanners();
    setRefreshing(false);
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const filteredBanners = banners.filter(banner => {
    const matchesSearch = 
      banner.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      banner.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'active' && banner.isActive) ||
      (filterStatus === 'inactive' && !banner.isActive);
    return matchesSearch && matchesStatus;
  });

  const handleCreateBanner = () => {
    showToast('Create banner functionality coming soon', 'info');
  };

  const handleEdit = (banner: HeroBanner) => {
    showToast('Edit functionality coming soon', 'info');
  };

  const handleDelete = (banner: HeroBanner) => {
    showToast('Delete functionality coming soon', 'info');
  };

  const handleView = (banner: HeroBanner) => {
    showToast('View functionality coming soon', 'info');
  };

  const handleToggleActive = (banner: HeroBanner) => {
    setBanners(prev => prev.map(b => 
      b.id === banner.id ? { ...b, isActive: !b.isActive } : b
    ));
    showToast(`Banner ${banner.isActive ? 'deactivated' : 'activated'}`, 'success');
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const isBannerExpired = (banner: HeroBanner) => {
    if (!banner.endDate) return false;
    return new Date() > banner.endDate;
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
            <Text style={styles.title}>Hero Banners</Text>
            <Text style={styles.subtitle}>Manage homepage banners and promotions</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleCreateBanner}
          >
            <Plus size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Create Banner</Text>
          </TouchableOpacity>
        </View>

        {/* Search and Filter */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color="#6B7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search banners..."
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
            { key: 'active', label: 'Active' },
            { key: 'inactive', label: 'Inactive' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.filterTab,
                filterStatus === tab.key && styles.filterTabActive
              ]}
              onPress={() => setFilterStatus(tab.key as any)}
            >
              <Text style={[
                styles.filterTabText,
                filterStatus === tab.key && styles.filterTabTextActive
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Banners List */}
        <View style={styles.bannersList}>
          {filteredBanners.map((banner) => (
            <View key={banner.id} style={styles.bannerCard}>
              <View style={styles.bannerHeader}>
                <View style={styles.bannerInfo}>
                  <View style={styles.bannerIcon}>
                    <ImageIcon size={24} color="#3B82F6" />
                  </View>
                  <View style={styles.bannerDetails}>
                    <Text style={styles.bannerTitle}>{banner.title}</Text>
                    <Text style={styles.bannerDescription}>{banner.description}</Text>
                  </View>
                </View>
                <View style={styles.bannerStats}>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: banner.isActive ? '#10B981' : '#EF4444' }
                  ]}>
                    <Text style={styles.statusText}>
                      {banner.isActive ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                  {isBannerExpired(banner) && (
                    <View style={styles.expiredBadge}>
                      <Text style={styles.expiredText}>Expired</Text>
                    </View>
                  )}
                </View>
              </View>
              
              {/* Banner Preview */}
              <View style={styles.bannerPreview}>
                <Image 
                  source={{ uri: banner.imageUrl }} 
                  style={styles.bannerImage}
                  resizeMode="cover"
                />
                <View style={styles.bannerOverlay}>
                  <Text style={styles.bannerPreviewTitle}>{banner.title}</Text>
                  <Text style={styles.bannerPreviewDescription}>{banner.description}</Text>
                </View>
              </View>
              
              <View style={styles.bannerMeta}>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Priority:</Text>
                  <Text style={styles.metaValue}>{banner.priority}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Views:</Text>
                  <Text style={styles.metaValue}>{banner.views.toLocaleString()}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Clicks:</Text>
                  <Text style={styles.metaValue}>{banner.clicks.toLocaleString()}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>CTR:</Text>
                  <Text style={styles.metaValue}>
                    {((banner.clicks / banner.views) * 100).toFixed(1)}%
                  </Text>
                </View>
              </View>

              {banner.linkUrl && (
                <View style={styles.linkContainer}>
                  <ExternalLink size={16} color="#6B7280" />
                  <Text style={styles.linkText}>{banner.linkUrl}</Text>
                </View>
              )}

              <View style={styles.dateContainer}>
                <View style={styles.dateItem}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.dateText}>
                    Start: {banner.startDate ? formatDate(banner.startDate) : 'No start date'}
                  </Text>
                </View>
                <View style={styles.dateItem}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.dateText}>
                    End: {banner.endDate ? formatDate(banner.endDate) : 'No end date'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.bannerActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleToggleActive(banner)}
                >
                  {banner.isActive ? (
                    <ToggleRight size={16} color="#10B981" />
                  ) : (
                    <ToggleLeft size={16} color="#6B7280" />
                  )}
                  <Text style={styles.actionButtonText}>
                    {banner.isActive ? 'Deactivate' : 'Activate'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleView(banner)}
                >
                  <Eye size={16} color="#3B82F6" />
                  <Text style={styles.actionButtonText}>Preview</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEdit(banner)}
                >
                  <Edit size={16} color="#F59E0B" />
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDelete(banner)}
                >
                  <Trash2 size={16} color="#EF4444" />
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {filteredBanners.length === 0 && (
          <View style={styles.emptyState}>
            <ImageIcon size={48} color="#D1D5DB" />
            <Text style={styles.emptyStateText}>No banners found</Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Create your first banner'}
            </Text>
          </View>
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
  bannersList: {
    padding: 24,
  },
  bannerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  bannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  bannerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  bannerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bannerDetails: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  bannerDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  bannerStats: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  expiredBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  expiredText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  bannerPreview: {
    height: 120,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 12,
  },
  bannerPreviewTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  bannerPreviewDescription: {
    fontSize: 12,
    color: '#E5E7EB',
  },
  bannerMeta: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  metaItem: {
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  linkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: 8,
    borderRadius: 6,
    marginBottom: 12,
    gap: 8,
  },
  linkText: {
    fontSize: 12,
    color: '#6B7280',
    flex: 1,
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: '#6B7280',
  },
  bannerActions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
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
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
});