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
  ClipboardList,
  Edit,
  Trash2,
  Eye,
  Clock,
  Target,
  DollarSign,
  Users,
  Calendar,
  BookOpen,
} from 'lucide-react-native';

interface MockTest {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // in minutes
  totalQuestions: number;
  passingScore: number; // percentage
  isPremium: boolean;
  isPaid: boolean;
  price: number;
  isActive: boolean;
  createdAt: Date;
  attempts: number;
  averageScore: number;
}

export default function MockTestManagement() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [mockTests, setMockTests] = useState<MockTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');

  const loadMockTests = async () => {
    try {
      setLoading(true);
      // Simulate API call - replace with actual data fetching
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMockTests([
        {
          id: '1',
          title: 'Mathematics Mock Test 1',
          description: 'Comprehensive mathematics practice test',
          category: 'Mathematics',
          difficulty: 'beginner',
          duration: 60,
          totalQuestions: 25,
          passingScore: 60,
          isPremium: false,
          isPaid: false,
          price: 0,
          isActive: true,
          createdAt: new Date(),
          attempts: 89,
          averageScore: 72.5,
        },
        {
          id: '2',
          title: 'Advanced Physics Mock Test',
          description: 'Advanced physics concepts and problem solving',
          category: 'Physics',
          difficulty: 'advanced',
          duration: 90,
          totalQuestions: 40,
          passingScore: 70,
          isPremium: true,
          isPaid: true,
          price: 199,
          isActive: true,
          createdAt: new Date(),
          attempts: 45,
          averageScore: 68.2,
        },
        {
          id: '3',
          title: 'Chemistry Practice Test',
          description: 'Chemistry fundamentals and applications',
          category: 'Chemistry',
          difficulty: 'intermediate',
          duration: 45,
          totalQuestions: 30,
          passingScore: 65,
          isPremium: false,
          isPaid: false,
          price: 0,
          isActive: true,
          createdAt: new Date(),
          attempts: 78,
          averageScore: 75.8,
        },
      ]);
    } catch (error) {
      console.error('Error loading mock tests:', error);
      showToast('Failed to load mock tests', 'error');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMockTests();
    setRefreshing(false);
  };

  useEffect(() => {
    loadMockTests();
  }, []);

  const filteredMockTests = mockTests.filter(test => {
    const matchesSearch = 
      test.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      test.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      test.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = filterDifficulty === 'all' || test.difficulty === filterDifficulty;
    return matchesSearch && matchesDifficulty;
  });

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

  const handleCreateMockTest = () => {
    showToast('Create mock test functionality coming soon', 'info');
  };

  const handleEdit = (test: MockTest) => {
    showToast('Edit functionality coming soon', 'info');
  };

  const handleDelete = (test: MockTest) => {
    showToast('Delete functionality coming soon', 'info');
  };

  const handleView = (test: MockTest) => {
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
            <Text style={styles.title}>Mock Test Management</Text>
            <Text style={styles.subtitle}>Manage all mock tests</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleCreateMockTest}
          >
            <Plus size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Create Mock Test</Text>
          </TouchableOpacity>
        </View>

        {/* Search and Filter */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color="#6B7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search mock tests..."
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
            { key: 'beginner', label: 'Beginner' },
            { key: 'intermediate', label: 'Intermediate' },
            { key: 'advanced', label: 'Advanced' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.filterTab,
                filterDifficulty === tab.key && styles.filterTabActive
              ]}
              onPress={() => setFilterDifficulty(tab.key as any)}
            >
              <Text style={[
                styles.filterTabText,
                filterDifficulty === tab.key && styles.filterTabTextActive
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Mock Tests List */}
        <View style={styles.mockTestsList}>
          {filteredMockTests.map((test) => (
            <View key={test.id} style={styles.mockTestCard}>
              <View style={styles.mockTestHeader}>
                <View style={styles.mockTestInfo}>
                  <View style={styles.mockTestIcon}>
                    <ClipboardList size={24} color="#8B5CF6" />
                  </View>
                  <View style={styles.mockTestDetails}>
                    <Text style={styles.mockTestTitle}>{test.title}</Text>
                    <Text style={styles.mockTestCategory}>{test.category}</Text>
                  </View>
                </View>
                <View style={styles.mockTestStats}>
                  <View style={[
                    styles.difficultyBadge,
                    { backgroundColor: getDifficultyColor(test.difficulty) }
                  ]}>
                    <Text style={styles.difficultyText}>
                      {test.difficulty.charAt(0).toUpperCase() + test.difficulty.slice(1)}
                    </Text>
                  </View>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: test.isActive ? '#10B981' : '#EF4444' }
                  ]}>
                    <Text style={styles.statusText}>
                      {test.isActive ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                </View>
              </View>
              
              <Text style={styles.mockTestDescription}>{test.description}</Text>
              
              <View style={styles.mockTestMeta}>
                <View style={styles.metaItem}>
                  <Clock size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{test.duration} min</Text>
                </View>
                <View style={styles.metaItem}>
                  <BookOpen size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{test.totalQuestions} questions</Text>
                </View>
                <View style={styles.metaItem}>
                  <Target size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{test.passingScore}% pass</Text>
                </View>
                <View style={styles.metaItem}>
                  <Users size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{test.attempts} attempts</Text>
                </View>
                <View style={styles.metaItem}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{formatDate(test.createdAt)}</Text>
                </View>
              </View>

              <View style={styles.scoreContainer}>
                <Text style={styles.scoreLabel}>Average Score:</Text>
                <Text style={styles.scoreValue}>{test.averageScore.toFixed(1)}%</Text>
              </View>

              {test.isPaid && (
                <View style={styles.priceContainer}>
                  <DollarSign size={16} color="#10B981" />
                  <Text style={styles.priceText}>₹{test.price}</Text>
                  {test.isPremium && (
                    <View style={styles.premiumBadge}>
                      <Text style={styles.premiumText}>Premium</Text>
                    </View>
                  )}
                </View>
              )}
              
              <View style={styles.mockTestActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleView(test)}
                >
                  <Eye size={16} color="#3B82F6" />
                  <Text style={styles.actionButtonText}>View</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEdit(test)}
                >
                  <Edit size={16} color="#F59E0B" />
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDelete(test)}
                >
                  <Trash2 size={16} color="#EF4444" />
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {filteredMockTests.length === 0 && (
          <View style={styles.emptyState}>
            <ClipboardList size={48} color="#D1D5DB" />
            <Text style={styles.emptyStateText}>No mock tests found</Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Create your first mock test'}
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
  mockTestsList: {
    padding: 24,
  },
  mockTestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  mockTestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  mockTestInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  mockTestIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  mockTestDetails: {
    flex: 1,
  },
  mockTestTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  mockTestCategory: {
    fontSize: 14,
    color: '#6B7280',
  },
  mockTestStats: {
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
    color: '#FFFFFF',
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
  mockTestDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  mockTestMeta: {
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
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    padding: 8,
    backgroundColor: '#EFF6FF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  scoreValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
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
  mockTestActions: {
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