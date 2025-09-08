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
import {
  Plus,
  Search,
  Filter,
  Package,
  Edit,
  Trash2,
  Eye,
  DollarSign,
  Users,
  Calendar,
  Star,
} from 'lucide-react-native';

interface Bundle {
  id: string;
  title: string;
  description: string;
  category: string;
  totalItems: number;
  isPremium: boolean;
  isPaid: boolean;
  price: number;
  isActive: boolean;
  createdAt: Date;
  sales: number;
  rating: number;
  items: string[]; // Array of content IDs
}

export default function BundleManagement() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const loadBundles = async () => {
    try {
      setLoading(true);
      // Simulate API call - replace with actual data fetching
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setBundles([
        {
          id: '1',
          title: 'Mathematics Complete Bundle',
          description: 'Complete mathematics course with exams, videos, and notes',
          category: 'Mathematics',
          totalItems: 15,
          isPremium: false,
          isPaid: true,
          price: 999,
          isActive: true,
          createdAt: new Date(),
          sales: 45,
          rating: 4.5,
          items: ['exam1', 'video1', 'notes1'],
        },
        {
          id: '2',
          title: 'Physics Master Bundle',
          description: 'Advanced physics concepts with practice tests',
          category: 'Physics',
          totalItems: 12,
          isPremium: true,
          isPaid: true,
          price: 1499,
          isActive: true,
          createdAt: new Date(),
          sales: 23,
          rating: 4.8,
          items: ['exam2', 'video2', 'notes2'],
        },
        {
          id: '3',
          title: 'Chemistry Fundamentals',
          description: 'Basic chemistry concepts and applications',
          category: 'Chemistry',
          totalItems: 8,
          isPremium: false,
          isPaid: false,
          price: 0,
          isActive: true,
          createdAt: new Date(),
          sales: 67,
          rating: 4.2,
          items: ['exam3', 'video3', 'notes3'],
        },
      ]);
    } catch (error) {
      console.error('Error loading bundles:', error);
      showToast('Failed to load bundles', 'error');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBundles();
    setRefreshing(false);
  };

  useEffect(() => {
    loadBundles();
  }, []);

  const filteredBundles = bundles.filter(bundle => {
    const matchesSearch = 
      bundle.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bundle.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bundle.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || bundle.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCreateBundle = () => {
    showToast('Create bundle functionality coming soon', 'info');
  };

  const handleEdit = (bundle: Bundle) => {
    showToast('Edit functionality coming soon', 'info');
  };

  const handleDelete = (bundle: Bundle) => {
    showToast('Delete functionality coming soon', 'info');
  };

  const handleView = (bundle: Bundle) => {
    showToast('View functionality coming soon', 'info');
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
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
            <Text style={styles.title}>Bundle Management</Text>
            <Text style={styles.subtitle}>Manage content bundles</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleCreateBundle}
          >
            <Plus size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Create Bundle</Text>
          </TouchableOpacity>
        </View>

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
                    <Text style={styles.bundleTitle}>{bundle.title}</Text>
                    <Text style={styles.bundleCategory}>{bundle.category}</Text>
                  </View>
                </View>
                <View style={styles.bundleStats}>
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
              
              <Text style={styles.bundleDescription}>{bundle.description}</Text>
              
              <View style={styles.bundleMeta}>
                <View style={styles.metaItem}>
                  <Package size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{bundle.totalItems} items</Text>
                </View>
                <View style={styles.metaItem}>
                  <Users size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{bundle.sales} sales</Text>
                </View>
                <View style={styles.metaItem}>
                  <Star size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{bundle.rating}★</Text>
                </View>
                <View style={styles.metaItem}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{formatDate(bundle.createdAt)}</Text>
                </View>
              </View>

              {bundle.isPaid && (
                <View style={styles.priceContainer}>
                  <DollarSign size={16} color="#10B981" />
                  <Text style={styles.priceText}>₹{bundle.price}</Text>
                  {bundle.isPremium && (
                    <View style={styles.premiumBadge}>
                      <Text style={styles.premiumText}>Premium</Text>
                    </View>
                  )}
                </View>
              )}
              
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
            <Text style={styles.emptyStateText}>No bundles found</Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Create your first bundle'}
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
  bundlesList: {
    padding: 24,
  },
  bundleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
    backgroundColor: '#F3F4F6',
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
    color: '#1F2937',
    marginBottom: 4,
  },
  bundleCategory: {
    fontSize: 14,
    color: '#6B7280',
  },
  bundleStats: {
    alignItems: 'flex-end',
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
  bundleDescription: {
    fontSize: 14,
    color: '#6B7280',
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
    color: '#6B7280',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    padding: 8,
    backgroundColor: '#F0FDF4',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  priceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
  },
  premiumBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  premiumText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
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