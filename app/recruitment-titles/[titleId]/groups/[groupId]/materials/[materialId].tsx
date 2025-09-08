import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { MaterialService } from '@/services/materialService';
import { SimpleAnalyticsService } from '@/services/simpleAnalyticsService';
import { ArrowLeft, BookOpen, Video, FileText, Play, Download, Lock, Unlock, Clock, Star } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function MaterialItemsPage() {
  const { titleId, groupId, materialId } = useLocalSearchParams<{ titleId: string; groupId: string; materialId: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [material, setMaterial] = useState<any>(null);
  const [materialItems, setMaterialItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (materialId) {
      loadData();
    }
  }, [materialId]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load material details
      const materialData = await MaterialService.getMaterialById(materialId!);
      setMaterial(materialData);

      // Load material items
      const itemsData = await MaterialService.getMaterialItems(materialId!);
      setMaterialItems(itemsData);
    } catch (error) {
      console.error('Error loading material data:', error);
      showToast('Error loading material', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getItemIcon = (type: string) => {
    switch (type) {
              case 'notes': return FileText;
      case 'video': return Video;
      case 'exam': return BookOpen;
      default: return BookOpen;
    }
  };

  const getItemColor = (type: string) => {
    switch (type) {
              case 'notes': return '#DC2626';
      case 'video': return '#2563EB';
      case 'exam': return '#059669';
      default: return '#6B7280';
    }
  };

  const handleItemClick = async (item: any) => {
    try {
      // Record analytics
      if (user?.id) {
        await SimpleAnalyticsService.recordClick(
          'material_item',
          item.id,
          item.title,
          user.id,
          user.email,
          user.role
        );
      }
      
      // Navigate to item content based on type
      if (item.type === 'notes') {
        router.push(`/notes-viewer/${item.contentId}?title=${encodeURIComponent(item.title)}`);
      } else if (item.type === 'video') {
        router.push(`/video-player/${item.contentId}?title=${encodeURIComponent(item.title)}`);
      } else if (item.type === 'exam') {
        router.push(`/exam/${item.contentId}?title=${encodeURIComponent(item.title)}`);
      } else {
        showToast(`Opening ${item.title}`, 'info');
      }
    } catch (error) {
      console.warn('Analytics recording failed:', error);
      showToast(`Opening ${item.title}`, 'info');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.loadingText}>Loading material items...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!material) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Material not found</Text>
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
          <Text style={styles.headerTitle}>{material.name}</Text>
          <Text style={styles.headerSubtitle}>Material Collection</Text>
        </View>
      </View>

      {/* Material Info */}
      <View style={styles.materialInfo}>
        <View style={[styles.materialIcon, { backgroundColor: material.color }]}>
          <Text style={styles.iconText}>{material.icon}</Text>
        </View>
        <View style={styles.materialDetails}>
          <Text style={styles.materialDescription}>{material.description}</Text>
          <View style={styles.materialStats}>
            <View style={styles.statItem}>
              <Clock size={12} color="#6B7280" />
              <Text style={styles.statText}>{materialItems.length} items</Text>
            </View>
            <View style={styles.statItem}>
              <Star size={12} color="#F59E0B" />
              <Text style={styles.statText}>Collection</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Items List */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {materialItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No Items Found</Text>
            <Text style={styles.emptyStateSubtitle}>
              This collection doesn't have any items yet.
            </Text>
          </View>
        ) : (
          <View style={styles.itemsGrid}>
            {materialItems.map((item) => {
              const IconComponent = getItemIcon(item.type);
              const iconColor = getItemColor(item.type);
              
              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.itemCard}
                  onPress={() => handleItemClick(item)}
                >
                  <View style={styles.itemHeader}>
                    <View style={[styles.itemIcon, { backgroundColor: `${iconColor}15` }]}>
                      <IconComponent size={24} color={iconColor} />
                    </View>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemTitle}>{item.title}</Text>
                      <Text style={styles.itemType}>
                        {item.type.toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.itemActions}>
                      {item.isPaid ? (
                        <View style={styles.paidBadge}>
                          <Lock size={12} color="#F59E0B" />
                          <Text style={styles.paidText}>Paid</Text>
                        </View>
                      ) : (
                        <View style={styles.freeBadge}>
                          <Unlock size={12} color="#059669" />
                          <Text style={styles.freeText}>Free</Text>
                        </View>
                      )}
                    </View>
                  </View>
                  
                  <View style={styles.itemActions}>
                    <TouchableOpacity style={styles.actionButton}>
                      <Play size={16} color="#2563EB" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton}>
                      <Download size={16} color="#6B7280" />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })}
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
  materialInfo: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  materialIcon: {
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
  materialDetails: {
    flex: 1,
  },
  materialDescription: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
    marginBottom: 8,
  },
  materialStats: {
    flexDirection: 'row',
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
  itemsGrid: {
    gap: 16,
  },
  itemCard: {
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
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  itemType: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'Inter-Medium',
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
  },
  paidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 4,
  },
  paidText: {
    fontSize: 12,
    color: '#F59E0B',
    fontFamily: 'Inter-Medium',
  },
  freeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 4,
  },
  freeText: {
    fontSize: 12,
    color: '#059669',
    fontFamily: 'Inter-Medium',
  },
});






