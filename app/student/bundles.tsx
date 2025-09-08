import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { Package, Play, FileText, BookOpen, ExternalLink, Users } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import RoleGuard from '@/components/RoleGuard';
import { BundleService, Bundle, BundleAssignment } from '@/services/bundleService';

export default function StudentBundlesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [assignments, setAssignments] = useState<BundleAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudentBundles();
  }, []);

  const loadStudentBundles = async () => {
    try {
      setLoading(true);
      
      // Get bundle assignments for the current student
      const studentAssignments = await BundleService.getStudentBundleAssignments(user?.uid || '');
      setAssignments(studentAssignments);

      // Get the actual bundle data for each assignment
      const bundlePromises = studentAssignments.map(assignment => 
        BundleService.getBundleById(assignment.bundleId)
      );
      
      const bundleResults = await Promise.all(bundlePromises);
      const validBundles = bundleResults.filter(bundle => bundle !== null) as Bundle[];
      
      setBundles(validBundles);
    } catch (error) {
      console.error('Error loading student bundles:', error);
      showToast('Failed to load bundles', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'exam': return '📝';
      case 'video': return '🎥';
      case 'pdf': return '📄';
      default: return '📁';
    }
  };

  const getContentTypeColor = (type: string) => {
    switch (type) {
      case 'exam': return '#EF4444';
      case 'video': return '#3B82F6';
      case 'pdf': return '#10B981';
      default: return '#6B7280';
    }
  };

  const handleContentAccess = (content: any, bundle: Bundle) => {
    // This would navigate to the actual content
    // For now, just show an alert
    Alert.alert(
      'Access Content',
      `Would you like to access "${content.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Access', onPress: () => {
          showToast(`Accessing ${content.title}...`, 'info');
          // Here you would navigate to the actual content
        }},
      ]
    );
  };

  const isAssignmentExpired = (assignment: BundleAssignment) => {
    if (!assignment.expiresAt) return false;
    return new Date() > assignment.expiresAt;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Loading your bundles...</Text>
      </View>
    );
  }

  return (
    <RoleGuard allowedRoles={['student']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>My Bundles</Text>
          <Text style={styles.subtitle}>Access your assigned content bundles</Text>
        </View>

        {bundles.length === 0 ? (
          <View style={styles.emptyState}>
            <Package size={48} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>No bundles assigned</Text>
            <Text style={styles.emptySubtitle}>
              Your teacher will assign bundles to you when they're ready
            </Text>
          </View>
        ) : (
          <ScrollView style={styles.bundlesContainer}>
            {bundles.map((bundle) => {
              const assignment = assignments.find(a => a.bundleId === bundle.id);
              const isExpired = assignment ? isAssignmentExpired(assignment) : false;
              
              return (
                <View key={bundle.id} style={styles.bundleCard}>
                  <View style={styles.bundleHeader}>
                    <View style={styles.bundleInfo}>
                      <Text style={styles.bundleTitle}>{bundle.title}</Text>
                      <Text style={styles.bundleDescription}>{bundle.description}</Text>
                      
                      {assignment && (
                        <View style={styles.assignmentInfo}>
                          <Text style={styles.assignmentDate}>
                            Assigned: {assignment.assignedAt.toLocaleDateString()}
                          </Text>
                          {assignment.expiresAt && (
                            <Text style={[
                              styles.expiryDate,
                              isExpired && styles.expiredText
                            ]}>
                              Expires: {assignment.expiresAt.toLocaleDateString()}
                              {isExpired && ' (Expired)'}
                            </Text>
                          )}
                        </View>
                      )}
                    </View>
                    
                    {isExpired && (
                      <View style={styles.expiredBadge}>
                        <Text style={styles.expiredBadgeText}>EXPIRED</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.bundleContents}>
                    <Text style={styles.contentsTitle}>Available Content:</Text>
                    <View style={styles.contentGrid}>
                      {bundle.contents.map((content) => (
                        <TouchableOpacity
                          key={content.id}
                          style={[
                            styles.contentCard,
                            isExpired && styles.expiredContentCard
                          ]}
                          onPress={() => !isExpired && handleContentAccess(content, bundle)}
                          disabled={isExpired}
                        >
                          <View style={styles.contentHeader}>
                            <Text style={styles.contentIcon}>
                              {getContentTypeIcon(content.type)}
                            </Text>
                            <View style={styles.contentBadges}>
                              {content.isPaid && (
                                <View style={styles.paidBadge}>
                                  <Text style={styles.paidText}>FREE</Text>
                                </View>
                              )}
                              {content.isBundleOnly && (
                                <View style={styles.bundleOnlyBadge}>
                                  <Text style={styles.bundleOnlyText}>Bundle</Text>
                                </View>
                              )}
                            </View>
                          </View>
                          
                          <Text style={styles.contentTitle}>{content.title}</Text>
                          <Text style={styles.contentType}>
                            {content.type.charAt(0).toUpperCase() + content.type.slice(1)}
                          </Text>
                          
                          {!isExpired && (
                            <View style={styles.accessButton}>
                              <Text style={styles.accessButtonText}>Access</Text>
                            </View>
                          )}
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        )}
      </View>
    </RoleGuard>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: Platform.OS === 'web' ? 24 : 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#6B7280',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#9CA3AF',
    textAlign: 'center',
  },
  bundlesContainer: {
    gap: 16,
  },
  bundleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
  },
  bundleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  bundleInfo: {
    flex: 1,
  },
  bundleTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  bundleDescription: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
    marginBottom: 8,
  },
  assignmentInfo: {
    marginTop: 8,
  },
  assignmentDate: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  expiryDate: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  expiredText: {
    color: '#EF4444',
    fontFamily: 'Inter-Medium',
  },
  expiredBadge: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  expiredBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: '#EF4444',
  },
  bundleContents: {
    marginTop: 12,
  },
  contentsTitle: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#374151',
    marginBottom: 12,
  },
  contentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  contentCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minWidth: 200,
    flex: 1,
  },
  expiredContentCard: {
    opacity: 0.5,
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  contentIcon: {
    fontSize: 24,
  },
  contentBadges: {
    flexDirection: 'row',
    gap: 4,
  },
  paidBadge: {
    backgroundColor: '#059669',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  paidText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  bundleOnlyBadge: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  bundleOnlyText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  contentTitle: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#1F2937',
    marginBottom: 4,
  },
  contentType: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    marginBottom: 12,
  },
  accessButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  accessButtonText: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#FFFFFF',
  },
});



























