import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { User, Settings, BookOpen, Trophy, Bell, CircleHelp as HelpCircle, LogOut, Star, Calendar, Shield, Users, UserPlus, MessageSquare, Send, Clock, Target, Bookmark as BookmarkIcon, ShoppingCart, FileText, Play, Package, ArrowRight, Percent } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { FirestoreService } from '@/services/firestoreService';
import { ContentAssignmentService } from '@/services/contentAssignmentService';
import { BundleService, Bundle, BundleAssignment } from '@/services/bundleService';
import { ExamAttempt, Bookmark, ContentAssignment, Exam, Video, Notes } from '@/types/firebase';

interface StudentProfileData {
  examAttempts: (ExamAttempt & { examTitle: string })[];
  purchasedContent: {
    exams: Exam[];
    videos: Video[];
    notes: Notes[];
    bundles: Bundle[];
  };
  bookmarks: (Bookmark & { contentTitle: string; contentType: string })[];
}

export default function ProfileScreen() {
  const { user, signOut, isRole } = useAuth();
  const router = useRouter();
  const [studentData, setStudentData] = useState<StudentProfileData | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user && isRole('student')) {
      loadStudentProfileData();
    }
  }, [user]);

  const loadStudentProfileData = async () => {
    if (!user || !isRole('student')) return;
    
    try {
      setLoading(true);
      
      // Load exam attempts
      const attempts = await FirestoreService.getUserExamAttempts(user.id);
      const examAttemptsWithTitles = await Promise.all(
        attempts.map(async (attempt) => {
          try {
            const exam = await FirestoreService.get<Exam>('exams', attempt.examId);
            return {
              ...attempt,
              examTitle: exam?.title || 'Unknown Exam'
            };
          } catch (error) {
            return {
              ...attempt,
              examTitle: 'Unknown Exam'
            };
          }
        })
      );

      // Load purchased content (assigned content)
      const assignments = await ContentAssignmentService.getStudentAssignments(user.id);
      const bundleAssignments = await BundleService.getStudentBundleAssignments(user.id);
      
      const purchasedExams: Exam[] = [];
      const purchasedVideos: Video[] = [];
      const purchasedNotes: Notes[] = [];
      const purchasedBundles: Bundle[] = [];

      // Get content details for assignments
      for (const assignment of assignments) {
        try {
          const content = await FirestoreService.get(
            assignment.contentType === 'exam' ? 'exams' : 
            assignment.contentType === 'video' ? 'videos' : 'pdfs', 
            assignment.contentId
          );
          
          if (content) {
            if (assignment.contentType === 'exam') {
              purchasedExams.push(content as Exam);
            } else if (assignment.contentType === 'video') {
              purchasedVideos.push(content as Video);
                          } else if (assignment.contentType === 'notes') {
                purchasedNotes.push(content as Notes);
              }
          }
        } catch (error) {
          console.error('Error loading assigned content:', error);
        }
      }

      // Get bundle details
      for (const bundleAssignment of bundleAssignments) {
        try {
          const bundle = await BundleService.getBundleById(bundleAssignment.bundleId);
          if (bundle) {
            purchasedBundles.push(bundle);
          }
        } catch (error) {
          console.error('Error loading bundle:', error);
        }
      }

      // Load bookmarks
      const bookmarks = await FirestoreService.getUserBookmarks(user.id);
      const bookmarksWithTitles = await Promise.all(
        bookmarks.map(async (bookmark) => {
          try {
            const content = await FirestoreService.get(
              bookmark.contentType === 'exam' ? 'exams' : 
              bookmark.contentType === 'video' ? 'videos' : 
              bookmark.contentType === 'notes' ? 'notes' : 'blogs', 
              bookmark.contentId
            );
            
            return {
              ...bookmark,
              contentTitle: (content && typeof content === 'object' && 'title' in content) ? (content.title as string) : 'Unknown Content',
              contentType: bookmark.contentType
            };
          } catch (error) {
            return {
              ...bookmark,
              contentTitle: 'Unknown Content',
              contentType: bookmark.contentType
            };
          }
        })
      );

      setStudentData({
        examAttempts: examAttemptsWithTitles,
        purchasedContent: {
          exams: purchasedExams,
          videos: purchasedVideos,
          notes: purchasedNotes,
          bundles: purchasedBundles
        },
        bookmarks: bookmarksWithTitles
      });
    } catch (error) {
      console.error('Error loading student profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStudentProfileData();
    setRefreshing(false);
  };

  const handleSignOut = () => {
    console.log('Sign out button clicked');
    console.log('Current user:', user);
    console.log('Platform:', Platform.OS);
    
    if (Platform.OS === 'web') {
      // For web, use browser confirm instead of Alert
      if (window.confirm('Are you sure you want to sign out?')) {
        performSignOut();
      }
    } else {
      // For mobile, use Alert
      Alert.alert(
        'Sign Out',
        'Are you sure you want to sign out?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Sign Out', 
            style: 'destructive',
            onPress: performSignOut
          }
        ]
      );
    }
  };

  const performSignOut = async () => {
    try {
      console.log('Starting sign out process...');
      await signOut();
      console.log('Sign out completed, navigating to login...');
      // Navigate to login page after successful sign out
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Sign out error:', error);
      if (Platform.OS === 'web') {
        alert('Failed to sign out');
      } else {
        Alert.alert('Error', 'Failed to sign out');
      }
    }
  };

  const getMenuItems = () => {
    const baseItems = [
      {
        id: 'settings',
        icon: Settings,
        title: 'Settings',
        description: 'App preferences and privacy',
        onPress: () => console.log('Settings pressed'),
      },
    ];

    const studentItems = [
      {
        id: 'achievements',
        icon: Trophy,
        title: 'Achievements',
        description: 'View your progress and badges',
        onPress: () => console.log('Achievements pressed'),
      },
      {
        id: 'help',
        icon: HelpCircle,
        title: 'Help & Support',
        description: 'Get help and contact support',
        onPress: () => console.log('Help pressed'),
      },
    ];

    const teacherItems = [
      {
        id: 'my-content',
        icon: BookOpen,
        title: 'My Content',
        description: 'View and manage created content',
        onPress: () => router.push('/admin/content'),
      },
      {
        id: 'categories',
        icon: BookOpen,
        title: 'Categories',
        description: 'Manage content categories',
        onPress: () => console.log('Categories pressed'),
      },
    ];

    const adminItems = [
      {
        id: 'user-management',
        icon: Users,
        title: 'User Management',
        description: 'Manage all users and permissions',
        onPress: () => router.push('/admin/users'),
      },
      {
        id: 'content-management',
        icon: BookOpen,
        title: 'Content Management',
        description: 'Create and manage all content',
        onPress: () => router.push('/admin/content'),
      },
      {
        id: 'assign-content',
        icon: Send,
        title: 'Assign Content',
        description: 'Assign paid content to students',
        onPress: () => router.push('/admin/assign-content'),
      },
      {
        id: 'blog-management',
        icon: MessageSquare,
        title: 'Blog Management',
        description: 'Create and manage blog posts',
        onPress: () => router.push('/admin/blog'),
      },
      {
        id: 'create-user',
        icon: UserPlus,
        title: 'Create User',
        description: 'Add new teachers or admins',
        onPress: () => console.log('Create User pressed'),
      },
      {
        id: 'system-admin',
        icon: Shield,
        title: 'System Administration',
        description: 'Advanced system settings',
        onPress: () => console.log('System Admin pressed'),
      },
    ];

    if (!user) return baseItems;

    switch (user.role) {
      case 'student':
        return [...baseItems, ...studentItems];
      case 'teacher':
        return [...baseItems, ...teacherItems];
      case 'admin':
      case 'superadmin':
        return [...baseItems, ...adminItems];
      default:
        return baseItems;
    }
  };

  const getRoleColor = (role: string) => {
    return {
      superadmin: '#DC2626',
      admin: '#2563EB',
      teacher: '#059669',
      student: '#D97706'
    }[role] || '#6B7280';
  };

  const getRoleLabel = (role: string) => {
    return {
      superadmin: 'Super Admin',
      admin: 'Administrator',
      teacher: 'Teacher',
      student: 'Student'
    }[role] || role;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'exam': return BookOpen;
      case 'video': return Play;
      case 'pdf': return FileText;
      case 'blog': return MessageSquare;
      default: return BookOpen;
    }
  };

  const getContentColor = (type: string) => {
    switch (type) {
      case 'exam': return '#2563EB';
      case 'video': return '#DC2626';
      case 'pdf': return '#059669';
      case 'blog': return '#7C3AED';
      default: return '#6B7280';
    }
  };

  const renderExamAttempts = () => {
    if (!studentData?.examAttempts?.length) {
      return (
        <View style={styles.emptySection}>
          <BookOpen size={48} color="#9CA3AF" />
          <Text style={styles.emptyTitle}>No Exam Attempts</Text>
          <Text style={styles.emptyDescription}>Start taking exams to see your attempts here</Text>
        </View>
      );
    }

    return (
      <View style={styles.section}>
        {studentData?.examAttempts?.slice(0, 5).map((attempt, index) => (
          <View key={attempt.id} style={styles.attemptCard}>
            <View style={styles.attemptHeader}>
              <Text style={styles.attemptTitle} numberOfLines={1}>
                {attempt.examTitle}
              </Text>
              <View style={[
                styles.attemptStatus, 
                { backgroundColor: attempt.passed ? '#10B981' : '#EF4444' }
              ]}>
                <Text style={styles.attemptStatusText}>
                  {attempt.passed ? 'PASSED' : 'FAILED'}
                </Text>
              </View>
            </View>
            
            <View style={styles.attemptDetails}>
              <View style={styles.attemptDetail}>
                <Target size={16} color="#6B7280" />
                <Text style={styles.attemptDetailText}>
                  Score: {attempt.score}%
                </Text>
              </View>
              <View style={styles.attemptDetail}>
                <Clock size={16} color="#6B7280" />
                <Text style={styles.attemptDetailText}>
                  Time: {formatTime(attempt.timeSpent || 0)}
                </Text>
              </View>
              <View style={styles.attemptDetail}>
                <Calendar size={16} color="#6B7280" />
                <Text style={styles.attemptDetailText}>
                  {formatDate(attempt.completedAt)}
                </Text>
              </View>
            </View>
          </View>
        ))}
        
        {studentData?.examAttempts?.length > 5 && (
          <TouchableOpacity style={styles.viewMoreButton}>
            <Text style={styles.viewMoreText}>View All {studentData.examAttempts.length} Attempts</Text>
            <ArrowRight size={16} color="#2563EB" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderPurchasedContent = () => {
    const totalPurchased = 
      (studentData?.purchasedContent.exams?.length || 0) + 
      (studentData?.purchasedContent.videos?.length || 0) + 
            (studentData?.purchasedContent.notes?.length || 0) +
        (studentData?.purchasedContent.bundles?.length || 0);

    if (!totalPurchased) {
      return (
        <View style={styles.emptySection}>
          <ShoppingCart size={48} color="#9CA3AF" />
          <Text style={styles.emptyTitle}>No Purchased Content</Text>
          <Text style={styles.emptyDescription}>Your purchased exams, videos, PDFs, and bundles will appear here</Text>
        </View>
      );
    }

    return (
      <View style={styles.section}>
        {/* Exams */}
        {studentData?.purchasedContent.exams?.slice(0, 3).map((exam) => (
          <View key={exam.id} style={styles.contentCard}>
            <View style={styles.contentIconContainer}>
              <BookOpen size={20} color="#2563EB" />
            </View>
            <View style={styles.contentInfo}>
              <Text style={styles.contentTitle} numberOfLines={1}>
                {exam.title}
              </Text>
              <Text style={styles.contentType}>Exam</Text>
            </View>
            <View style={styles.contentBadge}>
              <Text style={styles.contentBadgeText}>Purchased</Text>
            </View>
          </View>
        ))}

        {/* Videos */}
        {studentData?.purchasedContent.videos?.slice(0, 3).map((video) => (
          <View key={video.id} style={styles.contentCard}>
            <View style={styles.contentIconContainer}>
              <Play size={20} color="#DC2626" />
            </View>
            <View style={styles.contentInfo}>
              <Text style={styles.contentTitle} numberOfLines={1}>
                {video.title}
              </Text>
              <Text style={styles.contentType}>Video</Text>
            </View>
            <View style={styles.contentBadge}>
              <Text style={styles.contentBadgeText}>Purchased</Text>
            </View>
          </View>
        ))}

        {/* Notes */}
        {studentData?.purchasedContent.notes?.slice(0, 3).map((note) => (
          <View key={note.id} style={styles.contentCard}>
            <View style={styles.contentIconContainer}>
              <FileText size={20} color="#059669" />
            </View>
            <View style={styles.contentInfo}>
              <Text style={styles.contentTitle} numberOfLines={1}>
                {note.title}
              </Text>
              <Text style={styles.contentType}>Notes</Text>
            </View>
            <View style={styles.contentBadge}>
              <Text style={styles.contentBadgeText}>Purchased</Text>
            </View>
          </View>
        ))}

        {/* Bundles */}
        {studentData?.purchasedContent.bundles?.slice(0, 3).map((bundle) => (
          <View key={bundle.id} style={styles.contentCard}>
            <View style={styles.contentIconContainer}>
              <Package size={20} color="#7C3AED" />
            </View>
            <View style={styles.contentInfo}>
              <Text style={styles.contentTitle} numberOfLines={1}>
                {bundle.title}
              </Text>
              <Text style={styles.contentType}>Bundle ({bundle.contents.length} items)</Text>
            </View>
            <View style={styles.contentBadge}>
              <Text style={styles.contentBadgeText}>Purchased</Text>
            </View>
          </View>
        ))}

        {totalPurchased > 6 && (
          <TouchableOpacity style={styles.viewMoreButton}>
            <Text style={styles.viewMoreText}>View All {totalPurchased} Purchased Items</Text>
            <ArrowRight size={16} color="#2563EB" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderBookmarks = () => {
    if (!studentData?.bookmarks?.length) {
      return (
        <View style={styles.emptySection}>
          <BookmarkIcon size={48} color="#9CA3AF" />
          <Text style={styles.emptyTitle}>No Bookmarks</Text>
          <Text style={styles.emptyDescription}>Bookmark content to access it quickly from here</Text>
        </View>
      );
    }

    return (
      <View style={styles.section}>
        {studentData?.bookmarks?.slice(0, 5).map((bookmark) => {
          const IconComponent = getContentIcon(bookmark.contentType);
          const iconColor = getContentColor(bookmark.contentType);
          
          return (
            <View key={bookmark.id} style={styles.contentCard}>
              <View style={[styles.contentIconContainer, { backgroundColor: `${iconColor}15` }]}>
                <IconComponent size={20} color={iconColor} />
              </View>
              <View style={styles.contentInfo}>
                <Text style={styles.contentTitle} numberOfLines={1}>
                  {bookmark.contentTitle}
                </Text>
                <Text style={styles.contentType}>
                  {bookmark.contentType.charAt(0).toUpperCase() + bookmark.contentType.slice(1)}
                </Text>
              </View>
              <View style={styles.contentBadge}>
                <BookmarkIcon size={16} color="#F59E0B" />
                <Text style={styles.contentBadgeText}>Bookmarked</Text>
              </View>
            </View>
          );
        })}
        
        {studentData?.bookmarks?.length > 5 && (
          <TouchableOpacity style={styles.viewMoreButton}>
            <Text style={styles.viewMoreText}>View All {studentData.bookmarks.length} Bookmarks</Text>
            <ArrowRight size={16} color="#2563EB" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.profileInfo}>
            <View style={styles.avatar}>
              <User size={32} color="#FFFFFF" />
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.displayName || 'User'}</Text>
              <Text style={styles.userEmail}>{user?.email}</Text>
              <View style={styles.roleContainer}>
                <View style={[styles.roleBadge, { backgroundColor: getRoleColor(user?.role || '') }]}>
                  <Shield size={12} color="#FFFFFF" />
                  <Text style={styles.roleText}>
                    {getRoleLabel(user?.role || '')}
                  </Text>
                </View>
                {user?.subscription === 'premium' && (
                  <View style={styles.subscriptionBadge}>
                    <Star size={12} color="#F59E0B" />
                    <Text style={styles.subscriptionText}>Premium</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            {isRole('student') ? (
              <>
                <BookOpen size={20} color="#2563EB" />
                <Text style={styles.statNumber}>
                  {studentData?.examAttempts?.length || 0}
                </Text>
                <Text style={styles.statLabel}>Exams Taken</Text>
              </>
            ) : (
              <>
                <Users size={20} color="#2563EB" />
                <Text style={styles.statNumber}>0</Text>
                <Text style={styles.statLabel}>Users</Text>
              </>
            )}
          </View>
          <View style={styles.statItem}>
            {isRole('student') ? (
              <>
                <Trophy size={20} color="#059669" />
                <Text style={styles.statNumber}>
                  {studentData?.examAttempts.filter(a => a.passed).length || 0}
                </Text>
                <Text style={styles.statLabel}>Passed</Text>
              </>
            ) : (
              <>
                <BookOpen size={20} color="#059669" />
                <Text style={styles.statNumber}>0</Text>
                <Text style={styles.statLabel}>Content</Text>
              </>
            )}
          </View>
          <View style={styles.statItem}>
            {isRole('student') ? (
              <>
                <ShoppingCart size={20} color="#DC2626" />
                <Text style={styles.statNumber}>
                  {(studentData?.purchasedContent.exams?.length || 0) + 
                   (studentData?.purchasedContent.videos?.length || 0) + 
                   (studentData?.purchasedContent.notes?.length || 0) + 
                   (studentData?.purchasedContent.bundles?.length || 0)}
                </Text>
                <Text style={styles.statLabel}>Purchased</Text>
              </>
            ) : (
              <>
                <Calendar size={20} color="#DC2626" />
                <Text style={styles.statNumber}>25</Text>
                <Text style={styles.statLabel}>Days Active</Text>
              </>
            )}
          </View>
        </View>

        {/* Student-specific sections */}
        {isRole('student') && (
          <>
            {/* Exam Attempts Section */}
            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeader}>
                <BookOpen size={24} color="#2563EB" />
                <Text style={styles.sectionTitle}>Recent Exam Attempts</Text>
              </View>
              {renderExamAttempts()}
            </View>

            {/* Purchased Content Section */}
            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeader}>
                <ShoppingCart size={24} color="#059669" />
                <Text style={styles.sectionTitle}>Purchased Content</Text>
              </View>
              {renderPurchasedContent()}
            </View>

            {/* Bookmarks Section */}
            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeader}>
                <BookmarkIcon size={24} color="#F59E0B" />
                <Text style={styles.sectionTitle}>Bookmarked Content</Text>
              </View>
              {renderBookmarks()}
            </View>
          </>
        )}

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {getMenuItems().map((item) => {
            const IconComponent = item.icon;
            return (
              <TouchableOpacity
                key={item.id}
                style={styles.menuItem}
                onPress={item.onPress}
              >
                <View style={styles.menuItemContent}>
                  <View style={styles.menuItemIcon}>
                    <IconComponent size={20} color="#6B7280" />
                  </View>
                  <View style={styles.menuItemText}>
                    <Text style={styles.menuItemTitle}>{item.title}</Text>
                    <Text style={styles.menuItemDescription}>{item.description}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Sign Out */}
        <View style={styles.signOutContainer}>
          <TouchableOpacity 
            style={styles.signOutButton} 
            onPress={handleSignOut}
            activeOpacity={0.7}
          >
            <LogOut size={20} color="#DC2626" />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        {/* App Version */}
        <View style={styles.footer}>
          <Text style={styles.versionText}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    flex: 1,
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    marginBottom: 8,
  },
  roleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  roleText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
  },
  subscriptionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  subscriptionText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#D97706',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginTop: 12,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
  },
  sectionContainer: {
    backgroundColor: '#FFFFFF',
    marginTop: 12,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
  },
  section: {
    paddingHorizontal: 24,
  },
  emptySection: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#6B7280',
    marginTop: 12,
    marginBottom: 4,
  },
  emptyDescription: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
  },
  attemptCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  attemptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  attemptTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    flex: 1,
    marginRight: 12,
  },
  attemptStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  attemptStatusText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
  },
  attemptDetails: {
    gap: 8,
  },
  attemptDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  attemptDetailText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  contentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  contentIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  contentInfo: {
    flex: 1,
  },
  contentTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  contentType: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  contentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  contentBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#D97706',
  },
  viewMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  viewMoreText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#2563EB',
  },
  menuContainer: {
    backgroundColor: '#FFFFFF',
    marginTop: 12,
    paddingVertical: 8,
  },
  menuItem: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  menuItemText: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 2,
  },
  menuItemDescription: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  signOutContainer: {
    backgroundColor: '#FFFFFF',
    marginTop: 12,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  signOutText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#DC2626',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  versionText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
  },
});