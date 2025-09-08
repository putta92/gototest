import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  TextInput,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { FirestoreService } from '@/services/firestoreService';
import { BlogService } from '@/services/blogService';
import { HeroBannerService } from '@/services/heroBannerService';
import { SimpleAnalyticsService } from '@/services/simpleAnalyticsService';
import { RecruitmentTitleService } from '@/services/recruitmentTitleService';
import { Category, ExamAttempt, BlogPost, Exam, Video, PDF, HeroBanner } from '@/types/firebase';
import RoleGuard from '@/components/RoleGuard';
import HeroBannerComponent from '@/components/HeroBanner';
import { BookOpen, Clock, Trophy, TrendingUp, Users, ChartBar as BarChart3, Settings, MessageSquare, Pin, User, Eye, Search, Star, Play, FileText, CircleCheck as CheckCircle, Gift, Filter, Calendar, Award, Bookmark, ArrowRight, Download, Percent, Target, Plus, Video as VideoIcon } from 'lucide-react-native';
import { useRouter } from 'expo-router';

interface NewContent {
  id: string;
  title: string;
  type: 'exam' | 'video' | 'notes';
  categoryName: string;
  createdAt: Date;
  isPremium: boolean;
  duration?: number;
  pageCount?: number;
  difficulty?: string;
  thumbnailUrl?: string;
}

interface OfferContent {
  id: string;
  title: string;
  type: 'exam' | 'video' | 'notes';
  originalPrice: number;
  discountedPrice: number;
  discountPercent: number;
  categoryName: string;
  isPremium: boolean;
  thumbnailUrl?: string;
}

interface CompletedContent {
  id: string;
  title: string;
  type: 'exam' | 'video' | 'notes';
  completedAt: Date;
  score?: number;
  passed?: boolean;
  timeSpent?: number;
  thumbnailUrl?: string;
}

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [recruitmentTitles, setRecruitmentTitles] = useState<any[]>([]);
  const [recentAttempts, setRecentAttempts] = useState<ExamAttempt[]>([]);
  const [pinnedBlogs, setPinnedBlogs] = useState<BlogPost[]>([]);
  const [heroBanners, setHeroBanners] = useState<HeroBanner[]>([]);
  const [newContent, setNewContent] = useState<NewContent[]>([]);
  const [offerContent, setOfferContent] = useState<OfferContent[]>([]);
  const [completedContent, setCompletedContent] = useState<CompletedContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [pausedContent, setPausedContent] = useState<any[]>([]);
  const [topBundles, setTopBundles] = useState<any[]>([]);
  const [newlyAdded, setNewlyAdded] = useState<any[]>([]);

  const loadData = async () => {
    try {
      // Load data with individual error handling for each service
      let recruitmentTitlesData: any[] = [];
      let attemptsData: any[] = [];
      let pinnedBlogsData: any[] = [];
      let heroBannersData: any[] = [];

      try {
        recruitmentTitlesData = await RecruitmentTitleService.getAllTitles();
      } catch (error) {
        console.error('Error loading recruitment titles:', error);
        recruitmentTitlesData = [];
      }

      try {
        attemptsData = user?.id ? await FirestoreService.getUserExamAttempts(user.id) : [];
      } catch (error) {
        console.error('Error loading exam attempts:', error);
        attemptsData = [];
      }

      try {
        pinnedBlogsData = await BlogService.getPinnedBlogPosts();
      } catch (error) {
        console.error('Error loading pinned blogs:', error);
        pinnedBlogsData = [];
      }

      try {
        heroBannersData = await HeroBannerService.getActiveBanners();
      } catch (error) {
        console.error('Error loading hero banners:', error);
        heroBannersData = [];
      }

      // Load paused content
      let pausedContentData: any[] = [];
      try {
        if (user?.id) {
          const pausedExams = await FirestoreService.getUserExamAttempts(user.id);
          console.log('🔍 Raw exam attempts:', pausedExams);
          
          // For now, we'll focus on paused exams. Video and PDF progress can be added later
          pausedContentData = pausedExams
            .filter((attempt: any) => {
              console.log('🔍 Checking attempt:', attempt);
              console.log('🔍 examStarted:', attempt.examStarted);
              console.log('🔍 examCompleted:', attempt.examCompleted);
              return attempt.examStarted && !attempt.examCompleted;
            })
            .slice(0, 5);
          
          console.log('🔍 Filtered paused content:', pausedContentData);
        }
      } catch (error) {
        console.error('Error loading paused content:', error);
      }

      // Load top bundles
      let topBundlesData: any[] = [];
      try {
        const allBundles = await FirestoreService.getAll('bundles');
        topBundlesData = allBundles
          .sort((a: any, b: any) => (b.views || 0) - (a.views || 0))
          .slice(0, 5);
      } catch (error) {
        console.error('Error loading top bundles:', error);
      }

      // Load newly added content
      let newlyAddedData: any[] = [];
      try {
        const [exams, videos, pdfs] = await Promise.all([
          FirestoreService.getAll('exams'),
          FirestoreService.getAll('videos'),
          FirestoreService.getAll('pdfs')
        ]);
        
        const allContent = [
          ...exams.map((exam: any) => ({ ...exam, type: 'exam' })),
          ...videos.map((video: any) => ({ ...video, type: 'video' })),
          ...pdfs.map((pdf: any) => ({ ...pdf, type: 'notes' }))
        ];
        
        newlyAddedData = allContent
          .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5);
      } catch (error) {
        console.error('Error loading newly added content:', error);
      }
      
      setRecruitmentTitles(recruitmentTitlesData);
      setRecentAttempts(attemptsData.slice(0, 3));
      setPinnedBlogs(pinnedBlogsData.slice(0, 3));
      setHeroBanners(heroBannersData);
      // Add test data if no real data exists (for debugging)
      if (pausedContentData.length === 0) {
        console.log('🔍 Adding test paused content for debugging');
        pausedContentData = [
          {
            id: 'test-paused-1',
            title: 'Science Demo Exam',
            examTitle: 'Science Demo Exam',
            type: 'exam',
            progress: 45,
            examStarted: true,
            examCompleted: false
          }
        ];
      }
      
      if (topBundlesData.length === 0) {
        console.log('🔍 Adding test bundles for debugging');
        topBundlesData = [
          {
            id: 'test-bundle-1',
            title: 'Complete Science Course',
            description: 'Master all science concepts',
            views: 150,
            price: 299
          }
        ];
      }
      
      if (newlyAddedData.length === 0) {
        console.log('🔍 Adding test newly added content for debugging');
        newlyAddedData = [
          {
            id: 'test-new-1',
            title: 'Advanced Mathematics',
            type: 'exam',
            difficulty: 'Advanced',
            duration: 90
          }
        ];
      }
      
      setPausedContent(pausedContentData);
      setTopBundles(topBundlesData);
      setNewlyAdded(newlyAddedData);
      
      // Debug logging
      console.log('📊 Data Loading Results:');
      console.log('Paused Content:', pausedContentData.length, pausedContentData);
      console.log('Top Bundles:', topBundlesData.length, topBundlesData);
      console.log('Newly Added:', newlyAddedData.length, newlyAddedData);
      
      // Mock new content data (in real app, this would come from your backend)
      setNewContent([
        {
          id: '1',
          title: 'Advanced React Native Development',
          type: 'exam',
          categoryName: 'Programming',
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
          isPremium: true,
          duration: 120,
          difficulty: 'advanced'
        },
        {
          id: '2',
          title: 'Mobile App Design Principles',
          type: 'video',
          categoryName: 'Design',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          isPremium: false,
          duration: 45,
          thumbnailUrl: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=400'
        },
        {
          id: '3',
          title: 'JavaScript ES6+ Features Guide',
          type: 'notes',
          categoryName: 'Programming',
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          isPremium: false,
          pageCount: 24
        }
      ]);

      // Mock offer content data
      setOfferContent([
        {
          id: '4',
          title: 'Complete Web Development Course',
          type: 'exam',
          originalPrice: 49.99,
          discountedPrice: 24.99,
          discountPercent: 50,
          categoryName: 'Web Development',
          isPremium: true,
          thumbnailUrl: 'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=400'
        },
        {
          id: '5',
          title: 'Data Structures Masterclass',
          type: 'video',
          originalPrice: 79.99,
          discountedPrice: 39.99,
          discountPercent: 50,
          categoryName: 'Computer Science',
          isPremium: true,
          thumbnailUrl: 'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=400'
        }
      ]);

      // Mock completed content data
      setCompletedContent([
        {
          id: '6',
          title: 'React Fundamentals Quiz',
          type: 'exam',
          completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          score: 85,
          passed: true,
          timeSpent: 45
        },
        {
          id: '7',
          title: 'CSS Grid Layout Tutorial',
          type: 'video',
          completedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          timeSpent: 30,
          thumbnailUrl: 'https://images.pexels.com/photos/1181472/pexels-photo-1181472.jpeg?auto=compress&cs=tinysrgb&w=400'
        }
      ]);

    } catch (error) {
      console.error('Error loading home data:', error);
      setRecruitmentTitles([]);
      setRecentAttempts([]);
      setPinnedBlogs([]);
      setHeroBanners([]);
      setNewContent([]);
      setOfferContent([]);
      setCompletedContent([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
    } else {
      // Clear data when user is not authenticated
      setRecruitmentTitles([]);
      setRecentAttempts([]);
      setPinnedBlogs([]);
      setHeroBanners([]);
      setNewContent([]);
      setOfferContent([]);
      setCompletedContent([]);
      setLoading(false);
    }
  }, [user]);

  const onRefresh = () => {
    if (user) {
      setRefreshing(true);
      loadData();
    }
  };

  const getContentIcon = (type: 'exam' | 'video' | 'notes') => {
    switch (type) {
      case 'exam':
        return BookOpen;
      case 'video':
        return VideoIcon;
      case 'notes':
        return FileText;
      default:
        return BookOpen;
    }
  };

  const getContentColor = (type: 'exam' | 'video' | 'notes') => {
    switch (type) {
      case 'exam':
        return '#2563EB';
      case 'video':
        return '#DC2626';
      case 'notes':
        return '#059669';
      default:
        return '#6B7280';
    }
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'beginner':
        return '#059669';
      case 'intermediate':
        return '#D97706';
      case 'advanced':
        return '#DC2626';
      default:
        return '#6B7280';
    }
  };

  const handleContentClick = async (content: any, contentType: 'exam' | 'video' | 'notes' | 'bundle') => {
    try {
      // Record analytics only if user is logged in
      if (user?.id) {
        try {
          await SimpleAnalyticsService.recordClick(
            contentType,
            content.id,
            content.title,
            user.id,
            user.email,
            user.role
          );
        } catch (analyticsError) {
          // Log analytics error but don't block navigation
          console.warn('Analytics recording failed, but continuing with navigation:', analyticsError);
        }
      }

      // Navigate to content
      switch (contentType) {
        case 'exam':
          router.push(`/exam/${content.id}` as any);
          break;
        case 'video':
          router.push(`/video/${content.id}` as any);
          break;
        case 'notes':
          router.push(`/notes-viewer/${content.id}` as any);
          break;
        case 'bundle':
          router.push(`/student/bundles` as any);
          break;
      }
    } catch (error) {
      console.error('Error handling content click:', error);
    }
  };

  const renderStudentDashboard = () => (
    <>
      {/* Hero Banner */}
      {console.log('Hero banners count:', heroBanners.length)}
      {heroBanners.length > 0 ? (
        <HeroBannerComponent 
          banners={heroBanners}
          onBannerPress={(banner) => {
            console.log('Banner pressed:', banner);
            // Handle banner press if needed
          }}
        />
      ) : (
        <View style={styles.heroBannerPlaceholder}>
          <Text style={styles.heroBannerPlaceholderText}>No hero banners available</Text>
          <Text style={styles.heroBannerPlaceholderSubtext}>Create banners in admin panel</Text>
        </View>
      )}

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>Hello, {user?.displayName || 'Student'}!</Text>
          <Text style={styles.subtitle}>Ready to learn something new today?</Text>
        </View>
        <TouchableOpacity style={styles.profileButton} onPress={() => router.push('/profile')}>
          <View style={styles.profileAvatar}>
            <User size={20} color="#FFFFFF" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Search & Categories */}
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <Search size={20} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search courses, exams, videos..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
          <TouchableOpacity style={styles.filterButton}>
            <Filter size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Recruitment Titles */}
        <View style={styles.categoriesSection}>
          <View style={styles.categoriesHeader}>
            <Text style={styles.categoriesTitle}>Recruitment Titles</Text>
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => router.push('/recruitment-titles')}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <ArrowRight size={16} color="#6B7280" />
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
            <View style={styles.categoriesContainer}>
              {recruitmentTitles.map((title) => (
                <TouchableOpacity 
                  key={title.id} 
                  style={styles.categoryCard}
                  onPress={async () => {
                    try {
                      // Record analytics
                      if (user?.id) {
                        await SimpleAnalyticsService.recordClick(
                          'notes',
                          title.id,
                          title.name,
                          user.id,
                          user.email,
                          user.role
                        );
                      }
                      // Navigate directly to this title's groups page
                      router.push(`/recruitment-titles/${title.id}`);
                    } catch (error) {
                      console.warn('Analytics recording failed, but continuing with navigation:', error);
                      router.push(`/recruitment-titles/${title.id}`);
                    }
                  }}
                >
                  <View style={[styles.categoryIcon, { backgroundColor: title.color || '#2563EB' }]}>
                    <Text style={styles.categoryEmoji}>{title.icon}</Text>
                  </View>
                  <Text style={styles.categoryName}>{title.name}</Text>
                  <View style={styles.clickIndicator}>
                    <ArrowRight size={12} color="#6B7280" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>

      {/* Pinned Blog Posts */}
      {pinnedBlogs.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Pin size={20} color="#F59E0B" />
            <Text style={styles.sectionTitle}>📌 Featured Posts</Text>
            <TouchableOpacity style={styles.seeAllButton}>
              <Text style={styles.seeAllText}>See all</Text>
              <ArrowRight size={16} color="#6B7280" />
            </TouchableOpacity>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.horizontalContainer}>
              {pinnedBlogs.map((blog) => (
                <TouchableOpacity key={blog.id} style={styles.pinnedBlogCard}>
                  <Image 
                    source={{ uri: 'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=400' }}
                    style={styles.pinnedBlogImage}
                  />
                  <View style={styles.pinnedBlogContent}>
                    <View style={styles.pinnedBadge}>
                      <Pin size={12} color="#F59E0B" />
                    </View>
                    <Text style={styles.pinnedBlogTitle} numberOfLines={2}>{blog.title}</Text>
                    <Text style={styles.pinnedBlogSummary} numberOfLines={3}>{blog.summary}</Text>
                    <View style={styles.pinnedBlogMeta}>
                      <View style={styles.blogMetaItem}>
                        <User size={12} color="#6B7280" />
                        <Text style={styles.blogMetaText}>{blog.authorName}</Text>
                      </View>
                      <View style={styles.blogMetaItem}>
                        <Clock size={12} color="#6B7280" />
                        <Text style={styles.blogMetaText}>{blog.readTime} min</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {/* Continue Your Learning */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Play size={20} color="#3B82F6" />
          <Text style={styles.sectionTitle}>▶️ Continue Your Learning</Text>
          <TouchableOpacity style={styles.seeAllButton}>
            <Text style={styles.seeAllText}>See all</Text>
            <ArrowRight size={16} color="#6B7280" />
          </TouchableOpacity>
        </View>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.horizontalContainer}>
            {pausedContent.length > 0 ? (
              pausedContent.map((content) => (
                                  <TouchableOpacity 
                    key={content.id} 
                    style={styles.pausedContentCard}
                    onPress={() => handleContentClick(content, content.type)}
                  >
                  <View style={styles.pausedContentThumbnail}>
                    <Play size={24} color="#FFFFFF" />
                    <View style={styles.pausedProgressBar}>
                      <View 
                        style={[
                          styles.pausedProgressFill, 
                          { width: `${content.progress || 0}%` }
                        ]} 
                      />
                    </View>
                  </View>
                  <View style={styles.pausedContentInfo}>
                    <Text style={styles.pausedContentTitle} numberOfLines={2}>
                      {content.title || content.examTitle}
                    </Text>
                    <Text style={styles.pausedContentType}>
                      {content.type || 'Exam'} • {content.progress || 0}% complete
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptySectionCard}>
                <Text style={styles.emptySectionText}>No paused content</Text>
                <Text style={styles.emptySectionSubtext}>Start an exam to see it here</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>

      {/* Top Courses */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <TrendingUp size={20} color="#F59E0B" />
          <Text style={styles.sectionTitle}>🔥 Top Courses</Text>
          <TouchableOpacity style={styles.seeAllButton}>
            <Text style={styles.seeAllText}>See all</Text>
            <ArrowRight size={16} color="#6B7280" />
          </TouchableOpacity>
        </View>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.horizontalContainer}>
            {topBundles.length > 0 ? (
              topBundles.map((bundle) => (
                                  <TouchableOpacity 
                    key={bundle.id} 
                    style={styles.bundleCard}
                    onPress={() => handleContentClick(bundle, 'bundle')}
                  >
                  {bundle.thumbnail ? (
                    <Image source={{ uri: bundle.thumbnail }} style={styles.bundleThumbnail} />
                  ) : (
                    <View style={[styles.bundleThumbnailPlaceholder, { backgroundColor: '#8B5CF6' }]}>
                      <Text style={styles.bundleThumbnailText}>📦</Text>
                    </View>
                  )}
                  <View style={styles.bundleInfo}>
                    <Text style={styles.bundleTitle} numberOfLines={2}>{bundle.title}</Text>
                    <Text style={styles.bundleDescription} numberOfLines={2}>{bundle.description}</Text>
                    <View style={styles.bundleMeta}>
                      <Text style={styles.bundleViews}>{bundle.views || 0} views</Text>
                      {bundle.price && (
                        <Text style={styles.bundlePrice}>₹{bundle.price}</Text>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptySectionCard}>
                <Text style={styles.emptySectionText}>No courses available</Text>
                <Text style={styles.emptySectionSubtext}>Create bundles to see them here</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>

      {/* Newly Added */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Plus size={20} color="#10B981" />
          <Text style={styles.sectionTitle}>🆕 Newly Added</Text>
          <TouchableOpacity style={styles.seeAllButton}>
            <Text style={styles.seeAllText}>See all</Text>
            <ArrowRight size={16} color="#6B7280" />
          </TouchableOpacity>
        </View>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.horizontalContainer}>
            {newlyAdded.length > 0 ? (
              newlyAdded.map((content) => {
                const IconComponent = getContentIcon(content.type);
                const iconColor = getContentColor(content.type);
                
                return (
                  <TouchableOpacity 
                    key={content.id} 
                    style={styles.newContentCard}
                    onPress={() => handleContentClick(content, content.type)}
                  >
                    {content.thumbnail ? (
                      <Image source={{ uri: content.thumbnail }} style={styles.newContentThumbnailLarge} />
                    ) : (
                      <View style={[styles.newContentThumbnailPlaceholderLarge, { backgroundColor: iconColor }]}>
                        <IconComponent size={24} color="#FFFFFF" />
                      </View>
                    )}
                    <View style={styles.newContentInfo}>
                      <Text style={styles.newContentTitle} numberOfLines={2}>{content.title}</Text>
                      <Text style={styles.newContentType}>
                        {content.type?.toUpperCase()} • {content.difficulty || 'Beginner'}
                      </Text>
                      {content.duration && (
                        <Text style={styles.newContentDuration}>{content.duration} min</Text>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })
            ) : (
              <View style={styles.emptySectionCard}>
                <Text style={styles.emptySectionText}>No new content</Text>
                <Text style={styles.emptySectionSubtext}>Create content to see it here</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>

      {/* New Courses/Content */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <TrendingUp size={20} color="#10B981" />
          <Text style={styles.sectionTitle}>🆕 New Content</Text>
          <TouchableOpacity style={styles.seeAllButton}>
            <Text style={styles.seeAllText}>See all</Text>
            <ArrowRight size={16} color="#6B7280" />
          </TouchableOpacity>
        </View>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.horizontalContainer}>
            {newContent.map((content) => {
              const IconComponent = getContentIcon(content.type);
              const iconColor = getContentColor(content.type);
              
              return (
                <TouchableOpacity 
                  key={content.id} 
                  style={styles.contentCard}
                  onPress={() => handleContentClick(content, content.type)}
                >
                  {content.thumbnailUrl ? (
                    <Image source={{ uri: content.thumbnailUrl }} style={styles.contentThumbnail} />
                  ) : (
                    <View style={[styles.contentThumbnail, { backgroundColor: `${iconColor}15` }]}>
                      <IconComponent size={32} color={iconColor} />
                    </View>
                  )}
                  
                  <View style={styles.contentInfo}>
                    <View style={styles.contentHeader}>
                      <Text style={styles.contentTitle} numberOfLines={2}>{content.title}</Text>
                      {content.isPremium && (
                        <View style={styles.premiumBadge}>
                          <Star size={10} color="#F59E0B" />
                        </View>
                      )}
                    </View>
                    
                    <Text style={styles.contentCategory}>{content.categoryName}</Text>
                    
                    <View style={styles.contentMeta}>
                      <View style={styles.contentMetaItem}>
                        <IconComponent size={14} color="#6B7280" />
                        <Text style={styles.contentMetaText}>
                          {content.type === 'exam' ? `${content.duration} min` : 
                           content.type === 'video' ? `${content.duration} min` : 
                           `${content.pageCount} pages`}
                        </Text>
                      </View>
                      
                      {content.difficulty && (
                        <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(content.difficulty) }]}>
                          <Text style={styles.difficultyText}>{content.difficulty.toUpperCase()}</Text>
                        </View>
                      )}
                    </View>
                    
                    <Text style={styles.contentDate}>
                      {content.createdAt.toLocaleDateString()}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* Offers/Discounted Content */}
      {offerContent.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Gift size={20} color="#DC2626" />
            <Text style={styles.sectionTitle}>🔥 Special Offers</Text>
            <TouchableOpacity style={styles.seeAllButton}>
              <Text style={styles.seeAllText}>See all</Text>
              <ArrowRight size={16} color="#6B7280" />
            </TouchableOpacity>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.horizontalContainer}>
              {offerContent.map((content) => {
                const IconComponent = getContentIcon(content.type);
                const iconColor = getContentColor(content.type);
                
                return (
                  <TouchableOpacity key={content.id} style={styles.offerCard}>
                    <View style={styles.discountBadge}>
                      <Percent size={12} color="#FFFFFF" />
                      <Text style={styles.discountText}>{content.discountPercent}% OFF</Text>
                    </View>
                    
                    {content.thumbnailUrl ? (
                      <Image source={{ uri: content.thumbnailUrl }} style={styles.offerThumbnail} />
                    ) : (
                      <View style={[styles.offerThumbnail, { backgroundColor: `${iconColor}15` }]}>
                        <IconComponent size={32} color={iconColor} />
                      </View>
                    )}
                    
                    <View style={styles.offerContent}>
                      <Text style={styles.offerTitle} numberOfLines={2}>{content.title}</Text>
                      <Text style={styles.offerCategory}>{content.categoryName}</Text>
                      
                      <View style={styles.priceContainer}>
                        <Text style={styles.originalPrice}>${content.originalPrice}</Text>
                        <Text style={styles.discountedPrice}>${content.discountedPrice}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>
      )}

      {/* Recently Completed Content */}
      {completedContent.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <CheckCircle size={20} color="#10B981" />
            <Text style={styles.sectionTitle}>✅ Recently Completed</Text>
            <TouchableOpacity style={styles.seeAllButton}>
              <Text style={styles.seeAllText}>See all</Text>
              <ArrowRight size={16} color="#6B7280" />
            </TouchableOpacity>
          </View>
          
          {completedContent.map((content) => {
            const IconComponent = getContentIcon(content.type);
            const iconColor = getContentColor(content.type);
            
            return (
              <TouchableOpacity key={content.id} style={styles.completedCard}>
                <View style={[styles.completedIcon, { backgroundColor: `${iconColor}15` }]}>
                  <IconComponent size={24} color={iconColor} />
                </View>
                
                <View style={styles.completedContent}>
                  <Text style={styles.completedTitle}>{content.title}</Text>
                  <Text style={styles.completedDate}>
                    Completed {content.completedAt.toLocaleDateString()}
                  </Text>
                  
                  <View style={styles.completedMeta}>
                    {content.score && (
                      <View style={styles.scoreContainer}>
                        <Award size={14} color={content.passed ? '#10B981' : '#DC2626'} />
                        <Text style={[styles.scoreText, { color: content.passed ? '#10B981' : '#DC2626' }]}>
                          {content.score}% {content.passed ? 'Passed' : 'Failed'}
                        </Text>
                      </View>
                    )}
                    
                    {content.timeSpent && (
                      <View style={styles.timeContainer}>
                        <Clock size={14} color="#6B7280" />
                        <Text style={styles.timeText}>{content.timeSpent} min</Text>
                      </View>
                    )}
                  </View>
                </View>
                
                <TouchableOpacity style={styles.retakeButton}>
                  <Text style={styles.retakeText}>Review</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Mock Tests Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Target size={20} color="#8B5CF6" />
          <Text style={styles.sectionTitle}>🎯 Practice Mock Tests</Text>
          <TouchableOpacity style={styles.seeAllButton}>
            <Text style={styles.seeAllText}>See all</Text>
            <ArrowRight size={16} color="#6B7280" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.mockTestsContainer}>
          <TouchableOpacity style={styles.mockTestCard}>
            <View style={styles.mockTestIcon}>
              <Target size={24} color="#8B5CF6" />
            </View>
            <View style={styles.mockTestContent}>
              <Text style={styles.mockTestTitle}>Quick Practice Test</Text>
              <Text style={styles.mockTestDescription}>10 questions • 15 minutes</Text>
              <View style={styles.mockTestBadge}>
                <Text style={styles.mockTestBadgeText}>Instant Feedback</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.startMockTestButton}>
              <Text style={styles.startMockTestText}>Start</Text>
            </TouchableOpacity>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.mockTestCard}>
            <View style={styles.mockTestIcon}>
              <Target size={24} color="#F59E0B" />
            </View>
            <View style={styles.mockTestContent}>
              <Text style={styles.mockTestTitle}>Advanced Mock Exam</Text>
              <Text style={styles.mockTestDescription}>25 questions • 45 minutes</Text>
              <View style={styles.mockTestBadge}>
                <Text style={styles.mockTestBadgeText}>Premium</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.startMockTestButton}>
              <Text style={styles.startMockTestText}>Start</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.quickStats}>
        <View style={styles.statItem}>
          <View style={styles.statIcon}>
            <BookOpen size={20} color="#2563EB" />
          </View>
          <Text style={styles.statNumber}>{recentAttempts.length}</Text>
          <Text style={styles.statLabel}>Exams Taken</Text>
        </View>
        
        <View style={styles.statItem}>
          <View style={styles.statIcon}>
            <Trophy size={20} color="#10B981" />
          </View>
          <Text style={styles.statNumber}>{recentAttempts.filter(a => a.passed).length}</Text>
          <Text style={styles.statLabel}>Passed</Text>
        </View>
        
        <View style={styles.statItem}>
          <View style={styles.statIcon}>
            <TrendingUp size={20} color="#F59E0B" />
          </View>
          <Text style={styles.statNumber}>
            {recentAttempts.length > 0 ? Math.round(recentAttempts.reduce((sum, a) => sum + a.score, 0) / recentAttempts.length) : 0}%
          </Text>
          <Text style={styles.statLabel}>Avg Score</Text>
        </View>
      </View>
    </>
  );

  const renderTeacherDashboard = () => (
    <>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome, {user?.displayName || 'Teacher'}!</Text>
        <Text style={styles.subtitle}>Manage your classes and track student progress</Text>
      </View>

      {/* Teacher Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Users size={24} color="#2563EB" />
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Students</Text>
        </View>
        <View style={styles.statCard}>
          <BookOpen size={24} color="#059669" />
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Exams Created</Text>
        </View>
        <View style={styles.statCard}>
          <BarChart3 size={24} color="#DC2626" />
          <Text style={styles.statNumber}>0%</Text>
          <Text style={styles.statLabel}>Avg Performance</Text>
        </View>
      </View>

      {/* Teacher Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionButton}>
            <BookOpen size={24} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Create Exam</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Users size={24} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Add Student</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );

  const renderAdminDashboard = () => (
    <>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Admin Dashboard</Text>
        <Text style={styles.subtitle}>Manage system settings and users</Text>
      </View>

      {/* Admin Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Users size={24} color="#2563EB" />
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Total Users</Text>
        </View>
        <View style={styles.statCard}>
          <BookOpen size={24} color="#059669" />
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Total Exams</Text>
        </View>
        <View style={styles.statCard}>
          <Settings size={24} color="#DC2626" />
          <Text style={styles.statNumber}>System</Text>
          <Text style={styles.statLabel}>Management</Text>
        </View>
      </View>

      {/* Admin Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Admin Actions</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionButton}>
            <Users size={24} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Manage Users</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Settings size={24} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>System Settings</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );

  const getDashboardContent = () => {
    if (!user) return null;
    
    switch (user.role) {
      case 'student':
        return renderStudentDashboard();
      case 'teacher':
        return renderTeacherDashboard();
      case 'admin':
      case 'superadmin':
        return renderAdminDashboard();
      default:
        return renderStudentDashboard();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {getDashboardContent()}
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
    paddingHorizontal: 24,
    paddingVertical: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerContent: {
    flex: 1,
  },
  greeting: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  profileButton: {
    marginLeft: 16,
  },
  profileAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchSection: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#1F2937',
    marginLeft: 12,
  },
  filterButton: {
    padding: 4,
  },
  categoriesSection: {
    marginTop: 8,
  },
  categoriesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoriesTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
  },
  categoriesScroll: {
    marginTop: 4,
  },
  categoriesContainer: {
    flexDirection: 'row',
    gap: 16,
    paddingRight: 24,
  },
  categoryCard: {
    alignItems: 'center',
    minWidth: 80,
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryEmoji: {
    fontSize: 24,
  },
  categoryName: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#374151',
    textAlign: 'center',
  },
  clickIndicator: {
    marginTop: 4,
    opacity: 0.6,
  },
  section: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    flex: 1,
    marginLeft: 8,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
  },
  horizontalContainer: {
    flexDirection: 'row',
    gap: 16,
    paddingRight: 24,
  },
  pinnedBlogCard: {
    width: 280,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  pinnedBlogImage: {
    width: '100%',
    height: 140,
    backgroundColor: '#F3F4F6',
  },
  pinnedBlogContent: {
    padding: 16,
  },
  pinnedBadge: {
    position: 'absolute',
    top: -8,
    right: 16,
    backgroundColor: '#FEF3C7',
    padding: 6,
    borderRadius: 6,
    zIndex: 1,
  },
  pinnedBlogTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 8,
    marginTop: 8,
  },
  pinnedBlogSummary: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  pinnedBlogMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  blogMetaItemLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  blogMetaTextLarge: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  contentCard: {
    width: 240,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  contentThumbnail: {
    width: '100%',
    height: 120,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentInfo: {
    padding: 16,
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  contentTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    flex: 1,
    marginRight: 8,
  },
  premiumBadge: {
    backgroundColor: '#FEF3C7',
    padding: 4,
    borderRadius: 4,
  },
  contentCategory: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
    marginBottom: 8,
  },
  contentMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  contentMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  contentMetaText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  difficultyText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  contentDate: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
  },
  offerCard: {
    width: 220,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  discountBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    zIndex: 1,
    gap: 4,
  },
  discountText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  offerThumbnail: {
    width: '100%',
    height: 120,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  offerContent: {
    padding: 16,
  },
  offerTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 8,
  },
  offerCategory: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
    marginBottom: 12,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  originalPrice: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  discountedPrice: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#DC2626',
  },
  completedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  completedIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  completedContent: {
    flex: 1,
  },
  completedTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  completedDate: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    marginBottom: 8,
  },
  completedMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scoreText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  retakeButton: {
    backgroundColor: '#EBF2FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retakeText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#2563EB',
  },
  quickStats: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 24,
    marginBottom: 24,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
  },
  
  // Legacy styles for other role dashboards
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  
  // Mock Test Styles
  mockTestsContainer: {
    gap: 12,
  },
  mockTestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  mockTestIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  mockTestContent: {
    flex: 1,
  },
  mockTestTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  mockTestDescription: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    marginBottom: 8,
  },
  mockTestBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  mockTestBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter-SemiBold',
    color: '#D97706',
  },
  startMockTestButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  startMockTestText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
  },
  heroBannerPlaceholder: {
    height: 200,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  heroBannerPlaceholderText: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#6B7280',
    marginBottom: 8,
  },
  heroBannerPlaceholderSubtext: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
  },
  // Paused Content Styles
  pausedContentCard: {
    width: 200,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  pausedContentThumbnail: {
    height: 120,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pausedProgressBar: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
  },
  pausedProgressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  pausedContentInfo: {
    padding: 12,
  },
  pausedContentTitle: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  pausedContentType: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  // Bundle Styles
  bundleCard: {
    width: 200,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  bundleThumbnail: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  bundleThumbnailPlaceholder: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bundleThumbnailText: {
    fontSize: 32,
  },
  bundleInfo: {
    padding: 12,
  },
  bundleTitle: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  bundleDescription: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    marginBottom: 8,
  },
  bundleMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bundleViews: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  bundlePrice: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#059669',
  },
  // New Content Styles
  newContentCard: {
    width: 200,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  newContentThumbnailLarge: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  newContentThumbnailPlaceholderLarge: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newContentInfo: {
    padding: 12,
  },
  newContentTitle: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  newContentType: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    marginBottom: 4,
  },
  newContentDuration: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  // Empty Section Styles
  emptySectionCard: {
    width: 200,
    height: 120,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  emptySectionText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
    marginBottom: 4,
  },
  emptySectionSubtext: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    textAlign: 'center',
  },
   
   // Hero Section Styles
   heroSection: {
     paddingHorizontal: 24,
     paddingVertical: 20,
     backgroundColor: '#FFFFFF',
     borderBottomWidth: 1,
     borderBottomColor: '#E5E7EB',
   },
   heroGradient: {
     flex: 1,
     borderRadius: 20,
     padding: 24,
     justifyContent: 'space-between',
     backgroundColor: '#667eea',
   },
   heroContent: {
     flexDirection: 'row',
     justifyContent: 'space-between',
     alignItems: 'center',
   },
   welcomeSection: {
     flex: 1,
   },
   welcomeText: {
     fontSize: 28,
     fontFamily: 'Inter-Bold',
     color: '#FFFFFF',
     marginBottom: 4,
   },
   heroSubtitle: {
     fontSize: 18,
     fontFamily: 'Inter-Regular',
     color: '#FFFFFF',
     opacity: 0.9,
   },
   heroStats: {
     flexDirection: 'row',
     justifyContent: 'space-around',
     marginTop: 20,
   },
   
   // Search Bar Styles
   searchBar: {
     flexDirection: 'row',
     alignItems: 'center',
     backgroundColor: '#F9FAFB',
     borderRadius: 12,
     paddingHorizontal: 16,
     paddingVertical: 12,
     borderWidth: 1,
     borderColor: '#E5E7EB',
   },
   
   // Quick Actions Styles
   quickActionsSection: {
     paddingHorizontal: 24,
     paddingVertical: 20,
     backgroundColor: '#FFFFFF',
     borderBottomWidth: 1,
     borderBottomColor: '#E5E7EB',
   },
   quickActionsGrid: {
     flexDirection: 'row',
     gap: 12,
   },
   quickActionCard: {
     flex: 1,
     height: 100,
     borderRadius: 16,
     overflow: 'hidden',
     borderWidth: 1,
     borderColor: '#E5E7EB',
     shadowColor: '#000',
     shadowOffset: { width: 0, height: 2 },
     shadowOpacity: 0.1,
     shadowRadius: 4,
     elevation: 2,
   },
   quickActionGradient: {
     flex: 1,
     justifyContent: 'center',
     alignItems: 'center',
     borderRadius: 16,
   },
   quickActionText: {
     fontSize: 14,
     fontFamily: 'Inter-Medium',
     color: '#FFFFFF',
     marginTop: 8,
   },
   
   // Banner Section Styles
   bannerSection: {
     height: 200,
     marginBottom: 20,
   },
   
   // Horizontal Scroll Styles
   horizontalScroll: {
     paddingRight: 24,
   },
   
   // Continue Card Styles
   continueCard: {
     width: 280,
     backgroundColor: '#FFFFFF',
     borderRadius: 16,
     overflow: 'hidden',
     borderWidth: 1,
     borderColor: '#E5E7EB',
     shadowColor: '#000',
     shadowOffset: { width: 0, height: 2 },
     shadowOpacity: 0.1,
     shadowRadius: 4,
     elevation: 2,
     marginRight: 16,
   },
   continueCardHeader: {
     flexDirection: 'row',
     justifyContent: 'space-between',
     alignItems: 'center',
     padding: 16,
     backgroundColor: '#F3F4F6',
     borderBottomWidth: 1,
     borderBottomColor: '#E5E7EB',
   },
   progressContainer: {
     width: 40,
     height: 40,
     borderRadius: 20,
     backgroundColor: '#E0E7FF',
     justifyContent: 'center',
     alignItems: 'center',
   },
   progressRing: {
     width: 30,
     height: 30,
     borderRadius: 15,
     backgroundColor: '#2563EB',
     justifyContent: 'center',
     alignItems: 'center',
   },
   progressText: {
     fontSize: 12,
     fontFamily: 'Inter-Bold',
     color: '#FFFFFF',
   },
   playButton: {
     width: 32,
     height: 32,
     borderRadius: 16,
     backgroundColor: '#2563EB',
     justifyContent: 'center',
     alignItems: 'center',
   },
   continueCardContent: {
     padding: 16,
   },
   continueCardTitle: {
     fontSize: 16,
     fontFamily: 'Inter-SemiBold',
     color: '#1F2937',
     marginBottom: 4,
   },
   continueCardType: {
     fontSize: 12,
     fontFamily: 'Inter-Regular',
     color: '#6B7280',
     marginBottom: 8,
   },
   progressBar: {
     height: 6,
     backgroundColor: '#E5E7EB',
     borderRadius: 3,
     marginTop: 8,
   },
   progressFill: {
     height: '100%',
     backgroundColor: '#2563EB',
     borderRadius: 3,
   },
   
   // Course Card Styles
   courseCard: {
     width: 280,
     backgroundColor: '#FFFFFF',
     borderRadius: 16,
     overflow: 'hidden',
     borderWidth: 1,
     borderColor: '#E5E7EB',
     shadowColor: '#000',
     shadowOffset: { width: 0, height: 2 },
     shadowOpacity: 0.1,
     shadowRadius: 4,
     elevation: 2,
     marginRight: 16,
   },
   courseCardImage: {
     width: '100%',
     height: 120,
     position: 'relative',
   },
   courseThumbnail: {
     width: '100%',
     height: '100%',
     borderTopLeftRadius: 16,
     borderTopRightRadius: 16,
   },
   courseThumbnailPlaceholder: {
     width: '100%',
     height: '100%',
     borderTopLeftRadius: 16,
     borderTopRightRadius: 16,
     alignItems: 'center',
     justifyContent: 'center',
     backgroundColor: '#F3F4F6',
   },
   courseBadge: {
     position: 'absolute',
     top: 10,
     right: 10,
     backgroundColor: '#FEF3C7',
     paddingHorizontal: 8,
     paddingVertical: 4,
     borderRadius: 6,
     flexDirection: 'row',
     alignItems: 'center',
     gap: 4,
   },
   courseBadgeText: {
     fontSize: 10,
     fontFamily: 'Inter-Bold',
     color: '#D97706',
   },
   courseCardContent: {
     padding: 16,
   },
   courseCardTitle: {
     fontSize: 16,
     fontFamily: 'Inter-SemiBold',
     color: '#1F2937',
     marginBottom: 4,
   },
   courseCardDescription: {
     fontSize: 12,
     fontFamily: 'Inter-Regular',
     color: '#6B7280',
     marginBottom: 8,
   },
   courseCardMeta: {
     flexDirection: 'row',
     justifyContent: 'space-between',
     alignItems: 'center',
   },
   courseMetaItem: {
     flexDirection: 'row',
     alignItems: 'center',
     gap: 4,
   },
   courseMetaText: {
     fontSize: 12,
     fontFamily: 'Inter-Regular',
     color: '#6B7280',
   },
   coursePrice: {
     backgroundColor: '#E0E7FF',
     paddingHorizontal: 8,
     paddingVertical: 4,
     borderRadius: 6,
   },
   coursePriceText: {
     fontSize: 12,
     fontFamily: 'Inter-SemiBold',
     color: '#2563EB',
   },
   
  // New Content Card Styles
  newContentCardLarge: {
    width: 280,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    marginRight: 16,
  },
   newContentCardHeader: {
     flexDirection: 'row',
     justifyContent: 'space-between',
     alignItems: 'center',
     padding: 16,
     backgroundColor: '#F3F4F6',
     borderBottomWidth: 1,
     borderBottomColor: '#E5E7EB',
   },
   newContentThumbnail: {
     width: 48,
     height: 48,
     borderRadius: 24,
   },
   newContentThumbnailPlaceholder: {
     width: 48,
     height: 48,
     borderRadius: 24,
     alignItems: 'center',
     justifyContent: 'center',
   },
   newContentCardContent: {
     padding: 16,
   },
   newContentCardTitle: {
     fontSize: 16,
     fontFamily: 'Inter-SemiBold',
     color: '#1F2937',
     marginBottom: 4,
   },
   newContentCardCategory: {
     fontSize: 12,
     fontFamily: 'Inter-Medium',
     color: '#6B7280',
     marginBottom: 8,
   },
   newContentCardMeta: {
     flexDirection: 'row',
     justifyContent: 'space-between',
     alignItems: 'center',
     marginBottom: 8,
   },
   newContentMetaItem: {
     flexDirection: 'row',
     alignItems: 'center',
     gap: 4,
   },
   newContentMetaText: {
     fontSize: 12,
     fontFamily: 'Inter-Regular',
     color: '#6B7280',
   },
   newContentCardDate: {
     fontSize: 12,
     fontFamily: 'Inter-Regular',
     color: '#9CA3AF',
   },
   
  // Offer Card Styles
  offerCardLarge: {
    width: 280,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    marginRight: 16,
  },
   offerCardImage: {
     width: '100%',
     height: 120,
     position: 'relative',
   },
  offerThumbnailLarge: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
   offerThumbnailPlaceholder: {
     width: '100%',
     height: '100%',
     borderTopLeftRadius: 16,
     borderTopRightRadius: 16,
     alignItems: 'center',
     justifyContent: 'center',
     backgroundColor: '#F3F4F6',
   },
   offerThumbnailText: {
     fontSize: 32,
   },
   offerCardContent: {
     padding: 16,
   },
   offerCardTitle: {
     fontSize: 16,
     fontFamily: 'Inter-SemiBold',
     color: '#1F2937',
     marginBottom: 4,
   },
   offerCardCategory: {
     fontSize: 12,
     fontFamily: 'Inter-Medium',
     color: '#6B7280',
     marginBottom: 12,
   },
   offerCardPricing: {
     flexDirection: 'row',
     alignItems: 'baseline',
     gap: 8,
   },
   offerOriginalPrice: {
     fontSize: 14,
     fontFamily: 'Inter-Regular',
     color: '#9CA3AF',
     textDecorationLine: 'line-through',
   },
   offerDiscountedPrice: {
     fontSize: 18,
     fontFamily: 'Inter-Bold',
     color: '#DC2626',
   },
   offerPremiumBadge: {
     position: 'absolute',
     top: 0,
     left: 0,
     backgroundColor: '#FEF3C7',
     paddingHorizontal: 8,
     paddingVertical: 4,
     borderRadius: 6,
     flexDirection: 'row',
     alignItems: 'center',
     gap: 4,
   },
   offerPremiumText: {
     fontSize: 10,
     fontFamily: 'Inter-Bold',
     color: '#D97706',
   },
   
   // Blog Card Styles
   blogCard: {
     width: 280,
     backgroundColor: '#FFFFFF',
     borderRadius: 16,
     overflow: 'hidden',
     borderWidth: 1,
     borderColor: '#E5E7EB',
     shadowColor: '#000',
     shadowOffset: { width: 0, height: 2 },
     shadowOpacity: 0.1,
     shadowRadius: 4,
     elevation: 2,
     marginRight: 16,
   },
   blogCardImage: {
     width: '100%',
     height: 120,
     position: 'relative',
   },
   blogThumbnail: {
     width: '100%',
     height: '100%',
     borderTopLeftRadius: 16,
     borderTopRightRadius: 16,
   },
   blogPinBadge: {
     position: 'absolute',
     top: 10,
     right: 10,
     backgroundColor: '#FEF3C7',
     paddingHorizontal: 8,
     paddingVertical: 4,
     borderRadius: 6,
   },
   blogCardContent: {
     padding: 16,
   },
   blogCardTitle: {
     fontSize: 16,
     fontFamily: 'Inter-SemiBold',
     color: '#1F2937',
     marginBottom: 8,
   },
   blogCardSummary: {
     fontSize: 14,
     fontFamily: 'Inter-Regular',
     color: '#6B7280',
     lineHeight: 20,
     marginBottom: 12,
   },
   blogCardMeta: {
     flexDirection: 'row',
     gap: 16,
   },
   blogMetaItem: {
     flexDirection: 'row',
     alignItems: 'center',
     gap: 4,
   },
   blogMetaText: {
     fontSize: 12,
     fontFamily: 'Inter-Regular',
     color: '#6B7280',
   },
   
   // Categories Grid Styles
   categoriesGrid: {
     flexDirection: 'row',
     flexWrap: 'wrap',
     justifyContent: 'space-between',
     gap: 12,
   },
   categoryArrow: {
     position: 'absolute',
     bottom: 10,
     right: 10,
   },
   
   // Bottom Spacing
   bottomSpacing: {
     height: 100,
   },
});