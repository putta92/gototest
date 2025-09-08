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
  Briefcase,
  Edit,
  Trash2,
  Eye,
  Users,
  Calendar,
  BookOpen,
  ChevronRight,
} from 'lucide-react-native';

interface RecruitmentTitle {
  id: string;
  title: string;
  description: string;
  department: string;
  totalPositions: number;
  filledPositions: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  groups: Array<{
    id: string;
    name: string;
    description: string;
    totalMaterials: number;
  }>;
}

export default function RecruitmentTitles() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [recruitmentTitles, setRecruitmentTitles] = useState<RecruitmentTitle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');

  const loadRecruitmentTitles = async () => {
    try {
      setLoading(true);
      // Simulate API call - replace with actual data fetching
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setRecruitmentTitles([
        {
          id: '1',
          title: 'Software Engineer',
          description: 'Full-stack software development position',
          department: 'Engineering',
          totalPositions: 10,
          filledPositions: 3,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          groups: [
            { id: '1', name: 'Technical Skills', description: 'Programming and technical knowledge', totalMaterials: 15 },
            { id: '2', name: 'System Design', description: 'System architecture and design patterns', totalMaterials: 8 },
            { id: '3', name: 'Problem Solving', description: 'Algorithm and data structure problems', totalMaterials: 12 },
          ],
        },
        {
          id: '2',
          title: 'Data Scientist',
          description: 'Data analysis and machine learning position',
          department: 'Data Science',
          totalPositions: 5,
          filledPositions: 2,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          groups: [
            { id: '4', name: 'Statistics', description: 'Statistical analysis and probability', totalMaterials: 10 },
            { id: '5', name: 'Machine Learning', description: 'ML algorithms and models', totalMaterials: 14 },
            { id: '6', name: 'Data Visualization', description: 'Data presentation and visualization', totalMaterials: 6 },
          ],
        },
        {
          id: '3',
          title: 'Product Manager',
          description: 'Product strategy and management position',
          department: 'Product',
          totalPositions: 3,
          filledPositions: 1,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          groups: [
            { id: '7', name: 'Product Strategy', description: 'Product planning and strategy', totalMaterials: 9 },
            { id: '8', name: 'User Research', description: 'User experience and research methods', totalMaterials: 7 },
            { id: '9', name: 'Analytics', description: 'Product analytics and metrics', totalMaterials: 5 },
          ],
        },
      ]);
    } catch (error) {
      console.error('Error loading recruitment titles:', error);
      showToast('Failed to load recruitment titles', 'error');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRecruitmentTitles();
    setRefreshing(false);
  };

  useEffect(() => {
    loadRecruitmentTitles();
  }, []);

  const filteredTitles = recruitmentTitles.filter(title => {
    const matchesSearch = 
      title.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      title.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      title.department.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDepartment = filterDepartment === 'all' || title.department === filterDepartment;
    return matchesSearch && matchesDepartment;
  });

  const handleCreateTitle = () => {
    showToast('Create recruitment title functionality coming soon', 'info');
  };

  const handleEdit = (title: RecruitmentTitle) => {
    showToast('Edit functionality coming soon', 'info');
  };

  const handleDelete = (title: RecruitmentTitle) => {
    showToast('Delete functionality coming soon', 'info');
  };

  const handleView = (title: RecruitmentTitle) => {
    showToast('View functionality coming soon', 'info');
  };

  const handleViewGroups = (title: RecruitmentTitle) => {
    router.push(`/admin/groups/${title.id}` as any);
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
            <Text style={styles.title}>Recruitment Titles</Text>
            <Text style={styles.subtitle}>Manage recruitment positions and their content</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleCreateTitle}
          >
            <Plus size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Add Title</Text>
          </TouchableOpacity>
        </View>

        {/* Search and Filter */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color="#6B7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search titles..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity style={styles.filterButton}>
            <Filter size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Titles List */}
        <View style={styles.titlesList}>
          {filteredTitles.map((title) => (
            <View key={title.id} style={styles.titleCard}>
              <View style={styles.titleHeader}>
                <View style={styles.titleInfo}>
                  <View style={styles.titleIcon}>
                    <Briefcase size={24} color="#3B82F6" />
                  </View>
                  <View style={styles.titleDetails}>
                    <Text style={styles.titleName}>{title.title}</Text>
                    <Text style={styles.titleDepartment}>{title.department}</Text>
                  </View>
                </View>
                <View style={styles.titleStats}>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: title.isActive ? '#10B981' : '#EF4444' }
                  ]}>
                    <Text style={styles.statusText}>
                      {title.isActive ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                </View>
              </View>
              
              <Text style={styles.titleDescription}>{title.description}</Text>
              
              <View style={styles.positionsContainer}>
                <View style={styles.positionItem}>
                  <Text style={styles.positionLabel}>Total Positions:</Text>
                  <Text style={styles.positionValue}>{title.totalPositions}</Text>
                </View>
                <View style={styles.positionItem}>
                  <Text style={styles.positionLabel}>Filled Positions:</Text>
                  <Text style={styles.positionValue}>{title.filledPositions}</Text>
                </View>
                <View style={styles.positionItem}>
                  <Text style={styles.positionLabel}>Available:</Text>
                  <Text style={[styles.positionValue, { color: '#10B981' }]}>
                    {title.totalPositions - title.filledPositions}
                  </Text>
                </View>
              </View>
              
              <View style={styles.groupsContainer}>
                <Text style={styles.groupsTitle}>Content Groups ({title.groups.length}):</Text>
                <View style={styles.groupsList}>
                  {title.groups.map((group) => (
                    <View key={group.id} style={styles.groupItem}>
                      <BookOpen size={16} color="#6B7280" />
                      <View style={styles.groupDetails}>
                        <Text style={styles.groupName}>{group.name}</Text>
                        <Text style={styles.groupDescription}>{group.description}</Text>
                        <Text style={styles.groupMaterials}>{group.totalMaterials} materials</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
              
              <View style={styles.titleMeta}>
                <View style={styles.metaItem}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.metaText}>
                    Created: {formatDate(title.createdAt)}
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.metaText}>
                    Updated: {formatDate(title.updatedAt)}
                  </Text>
                </View>
              </View>
              
              <View style={styles.titleActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleViewGroups(title)}
                >
                  <Eye size={16} color="#3B82F6" />
                  <Text style={styles.actionButtonText}>View Groups</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEdit(title)}
                >
                  <Edit size={16} color="#F59E0B" />
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDelete(title)}
                >
                  <Trash2 size={16} color="#EF4444" />
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {filteredTitles.length === 0 && (
          <View style={styles.emptyState}>
            <Briefcase size={48} color="#D1D5DB" />
            <Text style={styles.emptyStateText}>No recruitment titles found</Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Create your first recruitment title'}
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
  titlesList: {
    padding: 24,
  },
  titleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  titleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  titleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  titleDetails: {
    flex: 1,
  },
  titleName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  titleDepartment: {
    fontSize: 14,
    color: '#6B7280',
  },
  titleStats: {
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
  titleDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  positionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  positionItem: {
    alignItems: 'center',
  },
  positionLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  positionValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  groupsContainer: {
    marginBottom: 12,
  },
  groupsTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  groupsList: {
    gap: 8,
  },
  groupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: 8,
    borderRadius: 6,
    gap: 8,
  },
  groupDetails: {
    flex: 1,
  },
  groupName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 2,
  },
  groupDescription: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  groupMaterials: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  titleMeta: {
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
  titleActions: {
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



