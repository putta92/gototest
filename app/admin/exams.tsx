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
import { ExamService } from '../../services/examService';
import { Exam } from '@/types/firebase';
import {
  Plus,
  Search,
  Filter,
  BookOpen,
  Edit,
  Trash2,
  Eye,
  Clock,
  Target,
  DollarSign,
  Users,
  Calendar,
} from 'lucide-react-native';

export default function ExamManagement() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');

  const loadExams = async () => {
    try {
      setLoading(true);
      const examsData = await ExamService.getExams();
      setExams(examsData || []);
    } catch (error) {
      console.error('Error loading exams:', error);
      showToast('Failed to load exams', 'error');
      setExams([]); // Set empty array on error to prevent crashes
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadExams();
    setRefreshing(false);
  };

  useEffect(() => {
    loadExams();
  }, []);

  const filteredExams = (exams || []).filter(exam => {
    if (!exam) return false;
    const titleText = typeof exam.title === 'string' ? exam.title : (exam.title?.english || exam.title?.tamil || '');
    const descriptionText = typeof exam.description === 'string' ? exam.description : (exam.description?.english || exam.description?.tamil || '');
    const matchesSearch = 
      (titleText || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (descriptionText || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (exam.categoryId || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = filterDifficulty === 'all' || exam.difficulty === filterDifficulty;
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

  const handleCreateExam = () => {
    router.push('/admin/create-exam' as any);
  };

  const handleEdit = (exam: Exam) => {
    showToast('Edit functionality coming soon', 'info');
  };

  const handleDelete = (exam: Exam) => {
    showToast('Delete functionality coming soon', 'info');
  };

  const handleView = (exam: Exam) => {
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
            <Text style={styles.title}>Exam Management</Text>
            <Text style={styles.subtitle}>Manage all exam content</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleCreateExam}
          >
            <Plus size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Create Exam</Text>
          </TouchableOpacity>
        </View>

        {/* Search and Filter */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color="#6B7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search exams..."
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

        {/* Exams List */}
        <View style={styles.examsList}>
          {filteredExams.map((exam) => (
            <View key={exam.id} style={styles.examCard}>
              <View style={styles.examHeader}>
                <View style={styles.examInfo}>
                  <View style={styles.examIcon}>
                    <BookOpen size={24} color="#3B82F6" />
                  </View>
                  <View style={styles.examDetails}>
                    <Text style={styles.examTitle}>
                      {typeof exam.title === 'string' ? exam.title : exam.title.english || exam.title.tamil}
                    </Text>
                    <Text style={styles.examCategory}>{exam.categoryId}</Text>
                  </View>
                </View>
                <View style={styles.examStats}>
                  <View style={[
                    styles.difficultyBadge,
                    { backgroundColor: getDifficultyColor(exam.difficulty) }
                  ]}>
                    <Text style={styles.difficultyText}>
                      {exam.difficulty.charAt(0).toUpperCase() + exam.difficulty.slice(1)}
                    </Text>
                  </View>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: exam.isActive ? '#10B981' : '#EF4444' }
                  ]}>
                    <Text style={styles.statusText}>
                      {exam.isActive ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                </View>
              </View>
              
              <Text style={styles.examDescription}>
                {typeof exam.description === 'string' ? exam.description : exam.description.english || exam.description.tamil}
              </Text>
              
              <View style={styles.examMeta}>
                <View style={styles.metaItem}>
                  <Clock size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{exam.duration} min</Text>
                </View>
                <View style={styles.metaItem}>
                  <Target size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{exam.passingScore}% pass</Text>
                </View>
                <View style={styles.metaItem}>
                  <BookOpen size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{exam.questions?.length || 0} questions</Text>
                </View>
                <View style={styles.metaItem}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{formatDate(exam.createdAt)}</Text>
                </View>
              </View>

              {exam.isPaid && (
                <View style={styles.priceContainer}>
                  <DollarSign size={16} color="#10B981" />
                  <Text style={styles.priceText}>₹{exam.price}</Text>
                  {exam.isPremium && (
                    <View style={styles.premiumBadge}>
                      <Text style={styles.premiumText}>Premium</Text>
                    </View>
                  )}
                </View>
              )}
              
              <View style={styles.examActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleView(exam)}
                >
                  <Eye size={16} color="#3B82F6" />
                  <Text style={styles.actionButtonText}>View</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEdit(exam)}
                >
                  <Edit size={16} color="#F59E0B" />
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDelete(exam)}
                >
                  <Trash2 size={16} color="#EF4444" />
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {filteredExams.length === 0 && (
          <View style={styles.emptyState}>
            <BookOpen size={48} color="#D1D5DB" />
            <Text style={styles.emptyStateText}>No exams found</Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Create your first exam'}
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
  examsList: {
    padding: 24,
  },
  examCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  examHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  examInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  examIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  examDetails: {
    flex: 1,
  },
  examTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  examCategory: {
    fontSize: 14,
    color: '#6B7280',
  },
  examStats: {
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
  examDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  examMeta: {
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
  examActions: {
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