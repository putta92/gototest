import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { RecruitmentTitleService } from '@/services/recruitmentTitleService';
import { GroupService } from '@/services/groupService';
import { SimpleAnalyticsService } from '@/services/simpleAnalyticsService';
import { ArrowLeft, BookOpen, Video, Package, Bell, FileText } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function GroupsPage() {
  const { titleId } = useLocalSearchParams<{ titleId: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [title, setTitle] = useState<any>(null);
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'english' | 'tamil'>('all');

  useEffect(() => {
    if (titleId) {
      loadTitleAndGroups();
    }
  }, [titleId]);

  const loadTitleAndGroups = async () => {
    try {
      setLoading(true);
      
      // Load recruitment title
      const titleData = await RecruitmentTitleService.getTitleById(titleId!);
      setTitle(titleData);

      // Load groups (only active ones for users)
      const groupsData = await GroupService.getGroupsByTitle(titleId!);
      setGroups(groupsData);
    } catch (error) {
      console.error('Error loading title and groups:', error);
      showToast('Error loading data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredGroups = () => {
    if (activeTab === 'all') {
      return groups;
    }
    return groups.filter(group => 
      group.language === activeTab || group.language === 'both'
    );
  };

  const getLanguageLabel = (language: string) => {
    switch (language) {
      case 'english': return 'English';
      case 'tamil': return 'Tamil';
      case 'both': return 'Both';
      default: return language;
    }
  };

  const handleGroupClick = async (group: any) => {
    try {
      // Record analytics
      if (user?.id) {
        await SimpleAnalyticsService.recordClick(
          'group',
          group.id,
          group.name,
          user.id,
          user.email,
          user.role
        );
      }
      // Navigate to user-facing materials page
      router.push(`/recruitment-titles/${titleId}/groups/${group.id}/materials`);
    } catch (error) {
      console.warn('Analytics recording failed, but continuing with navigation:', error);
      router.push(`/recruitment-titles/${titleId}/groups/${group.id}/materials`);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.loadingText}>Loading groups...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!title) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Recruitment title not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const filteredGroups = getFilteredGroups();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#1F2937" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{title.name} Groups</Text>
          <Text style={styles.headerSubtitle}>Explore study materials and content</Text>
        </View>
      </View>

      {/* Language Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'all' && styles.activeTab]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'english' && styles.activeTab]}
          onPress={() => setActiveTab('english')}
        >
          <Text style={[styles.tabText, activeTab === 'english' && styles.activeTabText]}>English</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'tamil' && styles.activeTab]}
          onPress={() => setActiveTab('tamil')}
        >
          <Text style={[styles.tabText, activeTab === 'tamil' && styles.activeTabText]}>Tamil</Text>
        </TouchableOpacity>
      </View>

      {/* Groups Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {filteredGroups.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No Groups Found</Text>
            <Text style={styles.emptyStateSubtitle}>
              {activeTab === 'all' 
                ? 'No groups are available for this recruitment title yet.'
                : `No ${activeTab} groups found. Switch to another tab.`
              }
            </Text>
          </View>
        ) : (
          <View style={styles.groupsGrid}>
            {filteredGroups.map((group) => (
              <TouchableOpacity
                key={group.id}
                style={styles.groupCard}
                onPress={() => handleGroupClick(group)}
              >
                <View style={styles.groupHeader}>
                  <View style={[styles.groupIcon, { backgroundColor: group.color }]}>
                    <Text style={styles.iconText}>{group.icon}</Text>
                  </View>
                  <View style={styles.groupInfo}>
                    <Text style={styles.groupName}>{group.name}</Text>
                    <View style={styles.groupMeta}>
                      <Text style={styles.languageBadge}>{getLanguageLabel(group.language)}</Text>
                      {group.announcement && (
                        <View style={styles.announcementBadge}>
                          <Bell size={12} color="#F59E0B" />
                          <Text style={styles.announcementText}>Announcement</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
                
                <Text style={styles.groupDescription}>{group.description}</Text>
                
                {group.announcement && (
                  <View style={styles.announcementContainer}>
                    <Text style={styles.announcementLabel}>Latest Announcement:</Text>
                    <Text style={styles.announcementContent}>{group.announcement}</Text>
                  </View>
                )}
                
                <View style={styles.groupStats}>
                  <View style={styles.statItem}>
                    <FileText size={14} color="#6B7280" />
                    <Text style={styles.statText}>{group.totalNotes} Notes</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Video size={14} color="#6B7280" />
                    <Text style={styles.statText}>{group.totalVideos} Videos</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Package size={14} color="#6B7280" />
                    <Text style={styles.statText}>{group.totalBundles} Bundles</Text>
                  </View>
                  <View style={styles.statusBadge}>
                    <Text style={[
                      styles.statusText,
                      { color: group.isActive ? '#059669' : '#6B7280' }
                    ]}>
                      {group.isActive ? 'Available' : 'Unavailable'}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
    fontFamily: 'Inter-Medium',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    fontFamily: 'Inter-Medium',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Inter-Regular',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  activeTab: {
    backgroundColor: '#2563EB',
  },
  tabText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#6B7280',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
    lineHeight: 24,
  },
  groupsGrid: {
    gap: 16,
  },
  groupCard: {
    backgroundColor: '#FFFFFF',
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
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  groupIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconText: {
    fontSize: 24,
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  groupMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  languageBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 12,
    color: '#374151',
    fontFamily: 'Inter-Medium',
  },
  announcementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  announcementText: {
    fontSize: 12,
    color: '#F59E0B',
    fontFamily: 'Inter-Medium',
  },
  groupDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
  },
  announcementContainer: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  announcementLabel: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#F59E0B',
    marginBottom: 4,
  },
  announcementContent: {
    fontSize: 14,
    color: '#92400E',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
  },
  groupStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'Inter-Regular',
  },
  statusBadge: {
    marginLeft: 'auto',
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
});


