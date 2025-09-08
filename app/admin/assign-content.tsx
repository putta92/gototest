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
  Send,
  Edit,
  Trash2,
  Eye,
  Users,
  Calendar,
  BookOpen,
  Video,
  FileText,
  Package,
} from 'lucide-react-native';

interface Assignment {
  id: string;
  title: string;
  description: string;
  assignedTo: string; // User ID or group
  assignedBy: string; // Admin/Teacher ID
  contentItems: Array<{
    id: string;
    type: 'exam' | 'video' | 'notes' | 'bundle';
    title: string;
  }>;
  dueDate?: Date;
  isActive: boolean;
  createdAt: Date;
  completedBy: string[]; // Array of user IDs who completed
}

export default function AssignContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed'>('all');

  const loadAssignments = async () => {
    try {
      setLoading(true);
      // Simulate API call - replace with actual data fetching
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setAssignments([
        {
          id: '1',
          title: 'Mathematics Fundamentals Assignment',
          description: 'Complete mathematics fundamentals course',
          assignedTo: 'Group A - Mathematics Students',
          assignedBy: 'Admin User',
          contentItems: [
            { id: '1', type: 'exam', title: 'Math Basics Exam' },
            { id: '2', type: 'video', title: 'Algebra Fundamentals' },
            { id: '3', type: 'notes', title: 'Geometry Notes' },
          ],
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
          isActive: true,
          createdAt: new Date(),
          completedBy: ['user1', 'user2'],
        },
        {
          id: '2',
          title: 'Physics Advanced Topics',
          description: 'Advanced physics concepts and problem solving',
          assignedTo: 'Group B - Physics Students',
          assignedBy: 'Teacher Smith',
          contentItems: [
            { id: '4', type: 'exam', title: 'Physics Advanced Exam' },
            { id: '5', type: 'video', title: 'Quantum Mechanics' },
            { id: '6', type: 'bundle', title: 'Physics Master Bundle' },
          ],
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
          isActive: true,
          createdAt: new Date(),
          completedBy: ['user3'],
        },
        {
          id: '3',
          title: 'Chemistry Basics Review',
          description: 'Review basic chemistry concepts',
          assignedTo: 'All Chemistry Students',
          assignedBy: 'Admin User',
          contentItems: [
            { id: '7', type: 'notes', title: 'Chemistry Basics Notes' },
            { id: '8', type: 'video', title: 'Chemical Reactions' },
          ],
          isActive: false,
          createdAt: new Date(),
          completedBy: ['user1', 'user2', 'user3', 'user4'],
        },
      ]);
    } catch (error) {
      console.error('Error loading assignments:', error);
      showToast('Failed to load assignments', 'error');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAssignments();
    setRefreshing(false);
  };

  useEffect(() => {
    loadAssignments();
  }, []);

  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = 
      assignment.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      assignment.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      assignment.assignedTo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'active' && assignment.isActive) ||
      (filterStatus === 'completed' && !assignment.isActive);
    return matchesSearch && matchesStatus;
  });

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'exam':
        return BookOpen;
      case 'video':
        return Video;
      case 'notes':
        return FileText;
      case 'bundle':
        return Package;
      default:
        return BookOpen;
    }
  };

  const getContentColor = (type: string) => {
    switch (type) {
      case 'exam':
        return '#3B82F6';
      case 'video':
        return '#EF4444';
      case 'notes':
        return '#10B981';
      case 'bundle':
        return '#8B5CF6';
      default:
        return '#6B7280';
    }
  };

  const handleCreateAssignment = () => {
    showToast('Create assignment functionality coming soon', 'info');
  };

  const handleEdit = (assignment: Assignment) => {
    showToast('Edit functionality coming soon', 'info');
  };

  const handleDelete = (assignment: Assignment) => {
    showToast('Delete functionality coming soon', 'info');
  };

  const handleView = (assignment: Assignment) => {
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
            <Text style={styles.title}>Assign Content</Text>
            <Text style={styles.subtitle}>Manage content assignments to users and groups</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleCreateAssignment}
          >
            <Plus size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Assign Content</Text>
          </TouchableOpacity>
        </View>

        {/* Search and Filter */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color="#6B7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search assignments..."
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
            { key: 'completed', label: 'Completed' },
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

        {/* Assignments List */}
        <View style={styles.assignmentsList}>
          {filteredAssignments.map((assignment) => (
            <View key={assignment.id} style={styles.assignmentCard}>
              <View style={styles.assignmentHeader}>
                <View style={styles.assignmentInfo}>
                  <View style={styles.assignmentIcon}>
                    <Send size={24} color="#3B82F6" />
                  </View>
                  <View style={styles.assignmentDetails}>
                    <Text style={styles.assignmentTitle}>{assignment.title}</Text>
                    <Text style={styles.assignmentAssignedTo}>To: {assignment.assignedTo}</Text>
                  </View>
                </View>
                <View style={styles.assignmentStats}>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: assignment.isActive ? '#10B981' : '#6B7280' }
                  ]}>
                    <Text style={styles.statusText}>
                      {assignment.isActive ? 'Active' : 'Completed'}
                    </Text>
                  </View>
                </View>
              </View>
              
              <Text style={styles.assignmentDescription}>{assignment.description}</Text>
              
              <View style={styles.contentItemsContainer}>
                <Text style={styles.contentItemsTitle}>Content Items:</Text>
                <View style={styles.contentItemsList}>
                  {assignment.contentItems.map((item, index) => {
                    const IconComponent = getContentIcon(item.type);
                    const iconColor = getContentColor(item.type);
                    
                    return (
                      <View key={index} style={styles.contentItem}>
                        <IconComponent size={16} color={iconColor} />
                        <Text style={styles.contentItemText}>{item.title}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
              
              <View style={styles.assignmentMeta}>
                <View style={styles.metaItem}>
                  <Users size={16} color="#6B7280" />
                  <Text style={styles.metaText}>
                    {assignment.completedBy.length} completed
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.metaText}>
                    {assignment.dueDate ? `Due: ${formatDate(assignment.dueDate)}` : 'No due date'}
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaText}>
                    Assigned: {formatDate(assignment.createdAt)}
                  </Text>
                </View>
              </View>
              
              <View style={styles.assignmentActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleView(assignment)}
                >
                  <Eye size={16} color="#3B82F6" />
                  <Text style={styles.actionButtonText}>View</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEdit(assignment)}
                >
                  <Edit size={16} color="#F59E0B" />
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDelete(assignment)}
                >
                  <Trash2 size={16} color="#EF4444" />
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {filteredAssignments.length === 0 && (
          <View style={styles.emptyState}>
            <Send size={48} color="#D1D5DB" />
            <Text style={styles.emptyStateText}>No assignments found</Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Create your first assignment'}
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
  assignmentsList: {
    padding: 24,
  },
  assignmentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  assignmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  assignmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  assignmentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  assignmentDetails: {
    flex: 1,
  },
  assignmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  assignmentAssignedTo: {
    fontSize: 14,
    color: '#6B7280',
  },
  assignmentStats: {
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
  assignmentDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  contentItemsContainer: {
    marginBottom: 12,
  },
  contentItemsTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  contentItemsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  contentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  contentItemText: {
    fontSize: 12,
    color: '#374151',
  },
  assignmentMeta: {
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
  assignmentActions: {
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



