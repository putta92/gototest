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
  MessageSquare,
  Edit,
  Trash2,
  Eye,
  Calendar,
  Users,
  Heart,
  MessageCircle,
  BookOpen,
} from 'lucide-react-native';

interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  author: string;
  category: string;
  tags: string[];
  isPublished: boolean;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  views: number;
  likes: number;
  comments: number;
  readTime: number; // in minutes
}

export default function BlogManagement() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');

  const loadBlogPosts = async () => {
    try {
      setLoading(true);
      // Simulate API call - replace with actual data fetching
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setBlogPosts([
        {
          id: '1',
          title: 'Getting Started with Mathematics',
          content: 'Mathematics is a fundamental subject that forms the basis of many other disciplines...',
          excerpt: 'Learn the basics of mathematics and how to approach problem-solving effectively.',
          author: 'Dr. Sarah Johnson',
          category: 'Mathematics',
          tags: ['mathematics', 'basics', 'education'],
          isPublished: true,
          isFeatured: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          publishedAt: new Date(),
          views: 1250,
          likes: 89,
          comments: 23,
          readTime: 5,
        },
        {
          id: '2',
          title: 'Advanced Physics Concepts',
          content: 'Physics is the study of matter, energy, and their interactions...',
          excerpt: 'Explore advanced physics concepts and their real-world applications.',
          author: 'Prof. Michael Chen',
          category: 'Physics',
          tags: ['physics', 'advanced', 'concepts'],
          isPublished: true,
          isFeatured: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          publishedAt: new Date(),
          views: 890,
          likes: 45,
          comments: 12,
          readTime: 8,
        },
        {
          id: '3',
          title: 'Chemistry in Daily Life',
          content: 'Chemistry is all around us, from the food we eat to the air we breathe...',
          excerpt: 'Discover how chemistry impacts our daily lives and the world around us.',
          author: 'Dr. Emily Rodriguez',
          category: 'Chemistry',
          tags: ['chemistry', 'daily-life', 'applications'],
          isPublished: false,
          isFeatured: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          views: 0,
          likes: 0,
          comments: 0,
          readTime: 6,
        },
      ]);
    } catch (error) {
      console.error('Error loading blog posts:', error);
      showToast('Failed to load blog posts', 'error');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBlogPosts();
    setRefreshing(false);
  };

  useEffect(() => {
    loadBlogPosts();
  }, []);

  const filteredPosts = blogPosts.filter(post => {
    const matchesSearch = 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'published' && post.isPublished) ||
      (filterStatus === 'draft' && !post.isPublished);
    return matchesSearch && matchesStatus;
  });

  const handleCreatePost = () => {
    showToast('Create blog post functionality coming soon', 'info');
  };

  const handleEdit = (post: BlogPost) => {
    showToast('Edit functionality coming soon', 'info');
  };

  const handleDelete = (post: BlogPost) => {
    showToast('Delete functionality coming soon', 'info');
  };

  const handleView = (post: BlogPost) => {
    showToast('View functionality coming soon', 'info');
  };

  const handleTogglePublished = (post: BlogPost) => {
    setBlogPosts(prev => prev.map(p => 
      p.id === post.id ? { 
        ...p, 
        isPublished: !p.isPublished,
        publishedAt: !p.isPublished ? new Date() : undefined
      } : p
    ));
    showToast(`Post ${post.isPublished ? 'unpublished' : 'published'}`, 'success');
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
            <Text style={styles.title}>Blog Management</Text>
            <Text style={styles.subtitle}>Manage blog posts and articles</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleCreatePost}
          >
            <Plus size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Create Post</Text>
          </TouchableOpacity>
        </View>

        {/* Search and Filter */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color="#6B7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search posts..."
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
            { key: 'published', label: 'Published' },
            { key: 'draft', label: 'Drafts' },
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

        {/* Blog Posts List */}
        <View style={styles.postsList}>
          {filteredPosts.map((post) => (
            <View key={post.id} style={styles.postCard}>
              <View style={styles.postHeader}>
                <View style={styles.postInfo}>
                  <View style={styles.postIcon}>
                    <MessageSquare size={24} color="#3B82F6" />
                  </View>
                  <View style={styles.postDetails}>
                    <Text style={styles.postTitle}>{post.title}</Text>
                    <Text style={styles.postAuthor}>By {post.author}</Text>
                  </View>
                </View>
                <View style={styles.postStats}>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: post.isPublished ? '#10B981' : '#F59E0B' }
                  ]}>
                    <Text style={styles.statusText}>
                      {post.isPublished ? 'Published' : 'Draft'}
                    </Text>
                  </View>
                  {post.isFeatured && (
                    <View style={styles.featuredBadge}>
                      <Text style={styles.featuredText}>Featured</Text>
                    </View>
                  )}
                </View>
              </View>
              
              <Text style={styles.postExcerpt}>{post.excerpt}</Text>
              
              <View style={styles.postMeta}>
                <View style={styles.metaItem}>
                  <BookOpen size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{post.category}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.metaText}>{post.readTime} min read</Text>
                </View>
                <View style={styles.metaItem}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.metaText}>
                    {post.isPublished && post.publishedAt 
                      ? formatDate(post.publishedAt) 
                      : formatDate(post.createdAt)
                    }
                  </Text>
                </View>
              </View>

              <View style={styles.engagementContainer}>
                <View style={styles.engagementItem}>
                  <Eye size={16} color="#6B7280" />
                  <Text style={styles.engagementText}>{post.views.toLocaleString()}</Text>
                </View>
                <View style={styles.engagementItem}>
                  <Heart size={16} color="#EF4444" />
                  <Text style={styles.engagementText}>{post.likes}</Text>
                </View>
                <View style={styles.engagementItem}>
                  <MessageCircle size={16} color="#3B82F6" />
                  <Text style={styles.engagementText}>{post.comments}</Text>
                </View>
              </View>

              <View style={styles.tagsContainer}>
                {post.tags.map((tag, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>#{tag}</Text>
                  </View>
                ))}
              </View>
              
              <View style={styles.postActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleTogglePublished(post)}
                >
                  <Text style={[
                    styles.actionButtonText,
                    { color: post.isPublished ? '#EF4444' : '#10B981' }
                  ]}>
                    {post.isPublished ? 'Unpublish' : 'Publish'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleView(post)}
                >
                  <Eye size={16} color="#3B82F6" />
                  <Text style={styles.actionButtonText}>View</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEdit(post)}
                >
                  <Edit size={16} color="#F59E0B" />
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDelete(post)}
                >
                  <Trash2 size={16} color="#EF4444" />
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {filteredPosts.length === 0 && (
          <View style={styles.emptyState}>
            <MessageSquare size={48} color="#D1D5DB" />
            <Text style={styles.emptyStateText}>No blog posts found</Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Create your first blog post'}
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
  postsList: {
    padding: 24,
  },
  postCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  postInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  postIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  postDetails: {
    flex: 1,
  },
  postTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  postAuthor: {
    fontSize: 14,
    color: '#6B7280',
  },
  postStats: {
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
  featuredBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  featuredText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  postExcerpt: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  postMeta: {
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
  engagementContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  engagementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  engagementText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  tagText: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '500',
  },
  postActions: {
    flexDirection: 'row',
    gap: 12,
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