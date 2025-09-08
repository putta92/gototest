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
import { SimpleAnalyticsService } from '@/services/simpleAnalyticsService';
import { ArrowLeft, Search, Filter, Award } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function RecruitmentTitlesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [recruitmentTitles, setRecruitmentTitles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecruitmentTitles();
  }, []);

  const loadRecruitmentTitles = async () => {
    try {
      setLoading(true);
      const titles = await RecruitmentTitleService.getAllTitles();
      setRecruitmentTitles(titles);
    } catch (error) {
      console.error('Error loading recruitment titles:', error);
      showToast('Error loading recruitment titles', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTitleClick = async (title: any) => {
    try {
      // Record analytics
      if (user?.id) {
        await SimpleAnalyticsService.recordClick(
          'recruitment_title',
          title.id,
          title.name,
          user.id,
          user.email,
          user.role
        );
      }
      // Navigate to user-facing groups page
      router.push(`/recruitment-titles/${title.id}`);
    } catch (error) {
      console.warn('Analytics recording failed, but continuing with navigation:', error);
      router.push(`/recruitment-titles/${title.id}`);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.loadingText}>Loading recruitment titles...</Text>
        </View>
      </SafeAreaView>
    );
  }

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
          <Text style={styles.headerTitle}>Recruitment Titles</Text>
          <Text style={styles.headerSubtitle}>Choose your exam board</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <Search size={20} color="#6B7280" />
          <Text style={styles.searchPlaceholder}>Search recruitment titles...</Text>
          <TouchableOpacity style={styles.filterButton}>
            <Filter size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Recruitment Titles Grid */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titlesGrid}>
          {recruitmentTitles.map((title) => (
            <TouchableOpacity
              key={title.id}
              style={styles.titleCard}
              onPress={() => handleTitleClick(title)}
            >
              <View style={[styles.titleIcon, { backgroundColor: title.color || '#2563EB' }]}>
                <Text style={styles.titleEmoji}>{title.icon}</Text>
              </View>
              <View style={styles.titleInfo}>
                <Text style={styles.titleName}>{title.name}</Text>
                <Text style={styles.titleDescription} numberOfLines={2}>
                  {title.description || 'Explore study materials and practice tests'}
                </Text>
                <View style={styles.titleMeta}>
                  <Award size={14} color="#6B7280" />
                  <Text style={styles.titleMetaText}>Available</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {recruitmentTitles.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No Recruitment Titles Available</Text>
            <Text style={styles.emptyStateSubtitle}>
              Check back later for available exam boards and study materials.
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
  searchSection: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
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
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 16,
    color: '#9CA3AF',
    fontFamily: 'Inter-Regular',
    marginLeft: 12,
  },
  filterButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  titlesGrid: {
    gap: 16,
  },
  titleCard: {
    flexDirection: 'row',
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
  titleIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  titleEmoji: {
    fontSize: 28,
  },
  titleInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  titleName: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 8,
  },
  titleDescription: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Inter-Regular',
    marginBottom: 12,
    lineHeight: 20,
  },
  titleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  titleMetaText: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'Inter-Medium',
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
});






