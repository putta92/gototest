import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Image } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Search, Clock, Users, BookOpen, Filter, Image as ImageIcon, Play, Pause } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/contexts/AuthContext';
import { FirestoreService } from '@/services/firestoreService';
import { Exam as FirebaseExam } from '@/types/firebase';

export default function ExamsScreen() {
  const [exams, setExams] = useState<FirebaseExam[]>([]);
  const [filteredExams, setFilteredExams] = useState<FirebaseExam[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [loading, setLoading] = useState(true);
  const [pausedExams, setPausedExams] = useState<{[key: string]: any}>({});
  const router = useRouter();
  const { user } = useAuth();

  const filters = ['All', 'Free', 'Paid'];
  const categories = ['All Categories', 'English', 'General Knowledge', 'Mathematics', 'Programming', 'Science', 'TNPSC'];

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    filterExams();
  }, [searchQuery, selectedFilter, selectedCategory, exams]);

  useEffect(() => {
    if (user) {
      checkPausedExams();
    }
  }, [user, exams]);

  // Refresh paused exams when screen comes back into focus
  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        checkPausedExams();
      }
    }, [user])
  );

  const fetchExams = async () => {
    try {
      const examsList = await FirestoreService.getAll<FirebaseExam>('exams');
      setExams(examsList);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching exams:', error);
      Alert.alert('Error', 'Failed to load exams');
      setLoading(false);
    }
  };

  const filterExams = () => {
    let filtered = exams;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(exam =>
        exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Price filter
    if (selectedFilter === 'Free') {
      filtered = filtered.filter(exam => !exam.isPaid);
    } else if (selectedFilter === 'Paid') {
      filtered = filtered.filter(exam => exam.isPaid);
    }

    // Category filter
    if (selectedCategory !== 'All Categories') {
      filtered = filtered.filter(exam => exam.categoryId === selectedCategory);
    }

    setFilteredExams(filtered);
  };

  const checkPausedExams = async () => {
    if (!user) return;
    
    const pausedStates: {[key: string]: any} = {};
    
    for (const exam of exams) {
      try {
        const savedState = await AsyncStorage.getItem(`exam_state_${exam.id}_${user.id}`);
        if (savedState) {
          const state = JSON.parse(savedState);
          if (state.examStarted && !state.examCompleted) {
            const answeredCount = Object.keys(state.selectedAnswers || {}).length;
            pausedStates[exam.id] = {
              answeredCount,
              totalQuestions: exam.questions?.length || 0,
              timeRemaining: state.timeRemaining || 0
            };
          }
        }
      } catch (error) {
        console.error('Error checking paused exam:', error);
      }
    }
    
    setPausedExams(pausedStates);
  };

  const handleExamPress = (examId: string) => {
    router.push(`/exam/${examId}`);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return '#22C55E';
      case 'intermediate': return '#F59E0B';
      case 'advanced': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const renderExamCard = (exam: FirebaseExam) => {
    const pausedState = pausedExams[exam.id];
    
    return (
      <TouchableOpacity
        key={exam.id}
        style={styles.examCard}
        onPress={() => handleExamPress(exam.id)}
        activeOpacity={0.8}
      >
        {/* Thumbnail */}
        {exam.thumbnail ? (
          <Image source={{ uri: exam.thumbnail }} style={styles.examThumbnail} />
        ) : (
          <View style={styles.examThumbnailPlaceholder}>
            <ImageIcon size={32} color="#9CA3AF" />
          </View>
        )}

        <View style={styles.examContent}>
          <View style={styles.examHeader}>
            <View style={styles.examTitleContainer}>
              <Text style={styles.examTitle}>{exam.title}</Text>
              <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(exam.difficulty) }]}>
                <Text style={styles.difficultyText}>{exam.difficulty.toUpperCase()}</Text>
              </View>
            </View>
            {exam.isPaid && (
              <View style={styles.priceBadge}>
                <Text style={styles.priceText}>₹{exam.price}</Text>
              </View>
            )}
          </View>

          <Text style={styles.examDescription}>{exam.description}</Text>

          {/* Paused Status */}
          {pausedState && (
            <View style={styles.pausedStatusContainer}>
              <View style={styles.pausedBadge}>
                <Pause size={14} color="#FF6B35" />
                <Text style={styles.pausedText}>PAUSED</Text>
              </View>
              <Text style={styles.pausedProgress}>
                {pausedState.answeredCount}/{pausedState.totalQuestions} answered
              </Text>
            </View>
          )}

          <View style={styles.examStats}>
            <View style={styles.statItem}>
              <BookOpen size={16} color="#6B7280" />
              <Text style={styles.statText}>{exam.questions.length} Questions</Text>
            </View>
            <View style={styles.statItem}>
              <Clock size={16} color="#6B7280" />
              <Text style={styles.statText}>{exam.duration} min</Text>
            </View>
            <View style={styles.statItem}>
              <Users size={16} color="#6B7280" />
              <Text style={styles.statText}>{exam.passingScore}% to pass</Text>
            </View>
          </View>

          {/* Resume Button */}
          {pausedState && (
            <View style={styles.resumeButtonContainer}>
              <TouchableOpacity style={styles.resumeButton} onPress={() => handleExamPress(exam.id)}>
                <Play size={16} color="#FFFFFF" />
                <Text style={styles.resumeButtonText}>Resume Exam</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading exams...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Exams</Text>
        <Text style={styles.subtitle}>Test your knowledge and skills</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search size={20} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search exams..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterButton,
                selectedFilter === filter && styles.activeFilterButton
              ]}
              onPress={() => setSelectedFilter(filter)}
            >
              <Text style={[
                styles.filterText,
                selectedFilter === filter && styles.activeFilterText
              ]}>
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryRow}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryButton,
                selectedCategory === category && styles.activeCategoryButton
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text style={[
                styles.categoryText,
                selectedCategory === category && styles.activeCategoryText
              ]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.examsContainer} showsVerticalScrollIndicator={false}>
        {filteredExams.length > 0 ? (
          filteredExams.map(renderExamCard)
        ) : (
          <View style={styles.noExamsContainer}>
            <Text style={styles.noExamsText}>No exams found</Text>
            <Text style={styles.noExamsSubtext}>Try adjusting your search or filters</Text>
          </View>
        )}
      </ScrollView>
    </View>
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
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#1F2937',
  },
  filtersContainer: {
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  filterRow: {
    paddingHorizontal: 20,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  activeFilterButton: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  activeFilterText: {
    color: '#FFFFFF',
  },
  categoriesContainer: {
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  categoryRow: {
    paddingHorizontal: 20,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F9FAFB',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  activeCategoryButton: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  activeCategoryText: {
    color: '#FFFFFF',
  },
  examsContainer: {
    flex: 1,
    padding: 20,
  },
  examCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  examThumbnail: {
    width: '100%',
    height: 160,
    resizeMode: 'cover',
  },
  examThumbnailPlaceholder: {
    width: '100%',
    height: 160,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  examContent: {
    padding: 20,
  },
  examHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  examTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  examTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  priceBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  priceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  examDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  examStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 6,
  },
  noExamsContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noExamsText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  noExamsSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  pausedStatusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FFEDD5',
  },
  pausedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pausedText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF6B35',
  },
  pausedProgress: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '500',
  },
  resumeButtonContainer: {
    marginTop: 12,
  },
  resumeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B35',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  resumeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});