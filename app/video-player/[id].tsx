import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, Video, Download, ExternalLink, Play, Clock, Star, Eye } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { FirestoreService } from '@/services/firestoreService';
import { SimpleAnalyticsService } from '@/services/simpleAnalyticsService';

interface Video {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration?: number;
  fileSize?: number;
  views?: number;
  downloads?: number;
  isPremium?: boolean;
  isPaid?: boolean;
  price?: number;
  categoryName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export default function VideoPlayer() {
  const { id, title } = useLocalSearchParams<{ id: string; title: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadVideo();
    }
  }, [id]);

  const loadVideo = async () => {
    try {
      setLoading(true);
      console.log('Loading video with ID:', id);
      
      const videoData = await FirestoreService.get<Video>('videos', id!);
      
      if (videoData) {
        console.log('Video loaded:', videoData);
        
        // Ensure dates are properly converted
        const processedVideoData = {
          ...videoData,
          createdAt: videoData.createdAt ? 
            (videoData.createdAt instanceof Date ? 
              videoData.createdAt : 
              new Date(videoData.createdAt)
            ) : 
            new Date(),
          updatedAt: videoData.updatedAt ? 
            (videoData.updatedAt instanceof Date ? 
              videoData.updatedAt : 
              new Date(videoData.updatedAt)
            ) : 
            new Date()
        };
        
        setVideo(processedVideoData);
        
        // Record view analytics
        if (user?.id) {
          try {
            await SimpleAnalyticsService.recordView(
              'video',
              processedVideoData.id,
              processedVideoData.title,
              user.id,
              user.email,
              user.role
            );
          } catch (analyticsError) {
            console.warn('Analytics recording failed:', analyticsError);
          }
        }
      } else {
        showToast('Video not found', 'error');
        router.back();
      }
    } catch (error) {
      console.error('Error loading video:', error);
      showToast('Error loading video', 'error');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handlePlayVideo = async () => {
    if (!video?.videoUrl) {
      showToast('Video URL not available', 'error');
      return;
    }

    try {
      // Record click analytics
      if (user?.id) {
        try {
          await SimpleAnalyticsService.recordClick(
            'video',
            video.id,
            video.title,
            user.id,
            user.email,
            user.role
          );
        } catch (analyticsError) {
          console.warn('Analytics recording failed:', analyticsError);
        }
      }

      // Open video in external player/browser
      const supported = await Linking.canOpenURL(video.videoUrl);
      
      if (supported) {
        await Linking.openURL(video.videoUrl);
      } else {
        showToast('Cannot open video. Please check the URL.', 'error');
      }
    } catch (error) {
      console.error('Error opening video:', error);
      showToast('Error opening video', 'error');
    }
  };

  const handleDownload = async () => {
    if (!video?.videoUrl) {
      showToast('Video URL not available', 'error');
      return;
    }

    try {
      // Record download analytics
      if (user?.id) {
        try {
          await SimpleAnalyticsService.recordDownload(
            'video',
            video.id,
            video.title,
            user.id,
            user.email,
            user.role
          );
        } catch (analyticsError) {
          console.warn('Analytics recording failed:', analyticsError);
        }
      }

      // For web, trigger download
      if (Platform.OS === 'web') {
        const link = document.createElement('a');
        link.href = video.videoUrl;
        link.download = `${video.title}.mp4`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('Download started', 'success');
      } else {
        // For mobile, open in browser
        await Linking.openURL(video.videoUrl);
        showToast('Opening video in browser', 'info');
      }
    } catch (error) {
      console.error('Error downloading video:', error);
      showToast('Error downloading video', 'error');
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.loadingText}>Loading video...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!video) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Video not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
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
          <Text style={styles.headerTitle} numberOfLines={1}>
            {title || video.title}
          </Text>
          <Text style={styles.headerSubtitle}>Video Content</Text>
        </View>
      </View>

      {/* Video Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Video Preview Card */}
        <View style={styles.videoCard}>
          <View style={styles.videoIcon}>
            <Video size={48} color="#2563EB" />
          </View>
          <Text style={styles.videoTitle}>{video.title}</Text>
          {video.description && (
            <Text style={styles.videoDescription}>{video.description}</Text>
          )}
          
          {/* Video Stats */}
          <View style={styles.videoStats}>
            {video.duration && (
              <View style={styles.statItem}>
                <Clock size={16} color="#6B7280" />
                <Text style={styles.statValue}>{formatDuration(video.duration)}</Text>
              </View>
            )}
            {video.fileSize && (
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Size</Text>
                <Text style={styles.statValue}>
                  {(video.fileSize / 1024 / 1024).toFixed(1)} MB
                </Text>
              </View>
            )}
            {video.views !== undefined && (
              <View style={styles.statItem}>
                <Eye size={16} color="#6B7280" />
                <Text style={styles.statValue}>{video.views}</Text>
              </View>
            )}
            {video.downloads !== undefined && (
              <View style={styles.statItem}>
                <Download size={16} color="#6B7280" />
                <Text style={styles.statValue}>{video.downloads}</Text>
              </View>
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, styles.primaryButton]}
              onPress={handlePlayVideo}
            >
              <Play size={20} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Play Video</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.secondaryButton]}
              onPress={handleDownload}
            >
              <Download size={20} color="#2563EB" />
              <Text style={styles.secondaryButtonText}>Download</Text>
            </TouchableOpacity>
          </View>

          {/* Premium/Paid Badge */}
          {(video.isPremium || video.isPaid) && (
            <View style={styles.premiumBadge}>
              <Star size={16} color="#F59E0B" />
              <Text style={styles.premiumText}>
                {video.isPremium ? 'Premium' : 'Paid'} Content
              </Text>
            </View>
          )}
        </View>

        {/* Additional Info */}
        {video.categoryName && (
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Category</Text>
            <Text style={styles.infoValue}>{video.categoryName}</Text>
          </View>
        )}

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Added</Text>
          <Text style={styles.infoValue}>
            {video.createdAt ? 
              (video.createdAt instanceof Date ? 
                video.createdAt.toLocaleDateString() : 
                new Date(video.createdAt).toLocaleDateString()
              ) : 
              'Date not available'
            }
          </Text>
        </View>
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
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#EF4444',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 20,
    textAlign: 'center',
  },
  backButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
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
  headerContent: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Inter-Regular',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  videoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  videoIcon: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  videoTitle: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  videoDescription: {
    fontSize: 16,
    color: '#6B7280',
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  videoStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  statItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'Inter-Medium',
  },
  statValue: {
    fontSize: 14,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
    minWidth: 120,
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#2563EB',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter-Medium',
  },
  secondaryButton: {
    backgroundColor: '#DBEAFE',
    borderWidth: 1,
    borderColor: '#2563EB',
  },
  secondaryButtonText: {
    color: '#2563EB',
    fontSize: 16,
    fontFamily: 'Inter-Medium',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  premiumText: {
    fontSize: 12,
    color: '#F59E0B',
    fontFamily: 'Inter-Medium',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  infoTitle: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Inter-Medium',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily: 'Inter-Regular',
  },
});
