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
import { RecruitmentTitleService } from '@/services/recruitmentTitleService';
import { GroupService } from '@/services/groupService';
import { MaterialService } from '@/services/materialService';
import { ArrangeItemsService } from '@/services/arrangeItemsService';
import { SimpleAnalyticsService } from '@/services/simpleAnalyticsService';
import { ArrowLeft, BookOpen, Video, FileText, Play, Download, Lock, Unlock, Clock, Star, CheckCircle, PlayCircle, Circle, ChevronDown, ChevronRight } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

interface MaterialWithArrangedGroups {
  material: any;
  arrangedGroups: Array<{
    arrangedGroup: any;
    leftItem?: any;
    rightItem?: any;
  }>;
}

export default function MaterialsPage() {
  const { titleId, groupId } = useLocalSearchParams<{ titleId: string; groupId: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [title, setTitle] = useState<any>(null);
  const [group, setGroup] = useState<any>(null);
  const [materialsWithGroups, setMaterialsWithGroups] = useState<MaterialWithArrangedGroups[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedMaterials, setExpandedMaterials] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (titleId && groupId) {
      loadData();
    }
  }, [titleId, groupId]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load recruitment title
      const titleData = await RecruitmentTitleService.getTitleById(titleId!);
      setTitle(titleData);

      // Load group
      const groupData = await GroupService.getGroupById(groupId!);
      setGroup(groupData);

      // Load all materials for this group
      const materials = await MaterialService.getMaterialsByGroup(groupId!);
      const materialsWithGroupsData: MaterialWithArrangedGroups[] = [];

      for (const material of materials) {
        if (material.type === 'multi') {
          try {
            // Load arranged groups for this material
            const arrangedGroups = await ArrangeItemsService.getArrangedItemGroupsByMaterial(material.id);
            const arrangedGroupsWithItems = [];

            for (const arrangedGroup of arrangedGroups) {
              // Load material items to get item details
              const materialItems = await MaterialService.getMaterialItems(material.id);
              const leftItem = arrangedGroup.leftItemId ? materialItems.find(item => item.id === arrangedGroup.leftItemId) : null;
              const rightItem = arrangedGroup.rightItemId ? materialItems.find(item => item.id === arrangedGroup.rightItemId) : null;

              arrangedGroupsWithItems.push({
                arrangedGroup,
                leftItem,
                rightItem
              });
            }

            materialsWithGroupsData.push({
              material,
              arrangedGroups: arrangedGroupsWithItems
            });
          } catch (error) {
            console.error(`Error loading arranged groups for material ${material.name}:`, error);
            // If arranged groups fail to load, still show the material but with empty arranged groups
            materialsWithGroupsData.push({
              material,
              arrangedGroups: []
            });
          }
        } else {
          // For single materials, create a simple structure
          materialsWithGroupsData.push({
            material,
            arrangedGroups: []
          });
        }
      }

      setMaterialsWithGroups(materialsWithGroupsData);
    } catch (error) {
      console.error('Error loading data:', error);
      showToast('Error loading materials', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleMaterialExpansion = (materialId: string) => {
    const newExpanded = new Set(expandedMaterials);
    if (newExpanded.has(materialId)) {
      newExpanded.delete(materialId);
    } else {
      newExpanded.add(materialId);
    }
    setExpandedMaterials(newExpanded);
  };

  const getMaterialIcon = (materialType: string) => {
    switch (materialType) {
              case 'notes': return FileText;
      case 'video': return Video;
      case 'exam': return BookOpen;

      default: return BookOpen;
    }
  };

  const getMaterialColor = (materialType: string) => {
    switch (materialType) {
              case 'notes': return '#DC2626';
      case 'video': return '#2563EB';
      case 'exam': return '#059669';

      default: return '#6B7280';
    }
  };

  const handleItemClick = async (item: any) => {
    try {
      if (!item) {
        showToast('Invalid item data', 'error');
        return;
      }

      if (user?.id && item.id && item.title) {
        try {
          await SimpleAnalyticsService.recordClick(
            'exam',
            item.id,
            item.title,
            user.id,
            user.email,
            user.role
          );
        } catch (analyticsError) {
          console.warn('Analytics recording failed:', analyticsError);
        }
      }

      // Navigate to the appropriate content based on item type
      if (item.type === 'notes') {
        router.push(`/notes-viewer/${item.contentId}?title=${encodeURIComponent(item.title)}` as any);
      } else if (item.type === 'video') {
        router.push(`/video-player/${item.contentId}?title=${encodeURIComponent(item.title)}` as any);
      } else if (item.type === 'exam') {
        router.push(`/exam/${item.contentId}?title=${encodeURIComponent(item.title)}` as any);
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
          <Text style={styles.loadingText}>Loading materials...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!title || !group) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Content not found</Text>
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
          <Text style={styles.headerTitle}>{group.name}</Text>
          <Text style={styles.headerSubtitle}>{title.name} • Learning Materials</Text>
        </View>
      </View>

      {/* Group Info */}
      <View style={styles.groupInfo}>
        <View style={[styles.groupIcon, { backgroundColor: group.color }]}>
          <Text style={styles.iconText}>{group.icon}</Text>
        </View>
        <View style={styles.groupDetails}>
          <Text style={styles.groupDescription}>{group.description}</Text>
          {group.announcement && (
            <View style={styles.announcementContainer}>
              <Text style={styles.announcementLabel}>Latest Announcement:</Text>
              <Text style={styles.announcementContent}>{group.announcement}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Materials Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {materialsWithGroups.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No Materials Found</Text>
            <Text style={styles.emptyStateSubtitle}>
              No learning materials are available for this group yet.
            </Text>
          </View>
        ) : (
          <View style={styles.materialsGrid}>
            {materialsWithGroups.map((materialData) => {
              const isMaterialExpanded = expandedMaterials.has(materialData.material.id);
              const totalGroups = materialData.arrangedGroups.length;
              const totalItems = materialData.arrangedGroups.reduce((sum, group) => {
                return sum + (group.leftItem ? 1 : 0) + (group.rightItem ? 1 : 0);
              }, 0);
              const IconComponent = getMaterialIcon(materialData.material.materialType || 'exam');
              const iconColor = getMaterialColor(materialData.material.materialType || 'exam');

              return (
                <View key={materialData.material.id} style={styles.materialCard}>
                  {/* Material Header */}
                  <TouchableOpacity
                    style={styles.materialHeader}
                    onPress={() => toggleMaterialExpansion(materialData.material.id)}
                  >
                    <View style={styles.headerLeft}>
                      <View style={[styles.materialIcon, { backgroundColor: `${iconColor}15` }]}>
                        <IconComponent size={24} color={iconColor} />
                      </View>
                      <View style={styles.materialInfo}>
                        <Text style={styles.materialTitle}>{materialData.material.name}</Text>
                        <Text style={styles.materialSubtitle}>
                          {totalItems} items, {totalGroups} sub-groups
                        </Text>
                      </View>
                    </View>
                    <View style={styles.headerRight}>
                      {materialData.material.isPaid ? (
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
                      {isMaterialExpanded ? (
                        <ChevronDown size={20} color="#6B7280" />
                      ) : (
                        <ChevronRight size={20} color="#6B7280" />
                      )}
                    </View>
                  </TouchableOpacity>

                  {/* Arranged Groups */}
                  {isMaterialExpanded && (
                    <View style={styles.arrangedGroupsContainer}>
                      {materialData.arrangedGroups.length > 0 ? (
                        materialData.arrangedGroups.map((groupData, index) => (
                          <View key={groupData.arrangedGroup.id} style={styles.arrangedGroupCard}>
                            <View style={styles.groupHeader}>
                              <Text style={styles.groupTitle}>{groupData.arrangedGroup.title}</Text>
                            </View>
                            <View style={styles.itemsContainer}>
                              {groupData.leftItem && (
                                <TouchableOpacity
                                  style={styles.itemCard}
                                  onPress={() => handleItemClick(groupData.leftItem)}
                                >
                                  <View style={styles.itemInfo}>
                                    <View style={styles.itemIcon}>
                                      {groupData.leftItem.type === 'notes' && <FileText size={20} color="#DC2626" />}
                                      {groupData.leftItem.type === 'video' && <Video size={20} color="#2563EB" />}
                                      {groupData.leftItem.type === 'exam' && <BookOpen size={20} color="#059669" />}

                                    </View>
                                    <View style={styles.itemDetails}>
                                      <Text style={styles.itemTitle}>{groupData.leftItem.title}</Text>
                                      <Text style={styles.itemType}>
                                        {groupData.leftItem.type.toUpperCase()}
                                      </Text>
                                    </View>
                                  </View>
                                  <View style={styles.itemStatus}>
                                    <Text style={styles.itemPosition}>Left</Text>
                                  </View>
                                </TouchableOpacity>
                              )}
                              {groupData.rightItem && (
                                <TouchableOpacity
                                  style={styles.itemCard}
                                  onPress={() => handleItemClick(groupData.rightItem)}
                                >
                                  <View style={styles.itemInfo}>
                                    <View style={styles.itemIcon}>
                                      {groupData.rightItem.type === 'notes' && <FileText size={20} color="#DC2626" />}
                                      {groupData.rightItem.type === 'video' && <Video size={20} color="#2563EB" />}
                                      {groupData.rightItem.type === 'exam' && <BookOpen size={20} color="#059669" />}

                                    </View>
                                    <View style={styles.itemDetails}>
                                      <Text style={styles.itemTitle}>{groupData.rightItem.title}</Text>
                                      <Text style={styles.itemType}>
                                        {groupData.rightItem.type.toUpperCase()}
                                      </Text>
                                    </View>
                                  </View>
                                  <View style={styles.itemStatus}>
                                    <Text style={styles.itemPosition}>Right</Text>
                                  </View>
                                </TouchableOpacity>
                              )}
                            </View>
                          </View>
                        ))
                      ) : (
                        <View style={styles.noGroupsContainer}>
                          <Text style={styles.noGroupsText}>No sub-groups created yet</Text>
                          <Text style={styles.noGroupsSubtext}>
                            Items will be organized into sub-groups by administrators
                          </Text>
                        </View>
                      )}
                    </View>
                  )}
                </View>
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
  groupInfo: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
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
  groupDetails: {
    flex: 1,
  },
  groupDescription: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
    marginBottom: 8,
  },
  announcementContainer: {
    backgroundColor: '#FEF3C7',
    padding: 8,
    borderRadius: 6,
  },
  announcementLabel: {
    fontSize: 10,
    fontFamily: 'Inter-SemiBold',
    color: '#F59E0B',
    marginBottom: 2,
  },
  announcementContent: {
    fontSize: 12,
    color: '#92400E',
    fontFamily: 'Inter-Regular',
    lineHeight: 16,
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
  materialsGrid: {
    gap: 16,
  },
  materialCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  materialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  materialIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  materialInfo: {
    flex: 1,
  },
  materialTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  materialSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Inter-Regular',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  paidText: {
    fontSize: 10,
    color: '#F59E0B',
    fontFamily: 'Inter-Medium',
  },
  freeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  freeText: {
    fontSize: 10,
    color: '#059669',
    fontFamily: 'Inter-Medium',
  },
  arrangedGroupsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  arrangedGroupCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
  },
  groupHeader: {
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  groupTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  groupOrder: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'Inter-Medium',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  itemsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  itemCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  itemInfo: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  itemIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemDetails: {
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#1F2937',
    marginBottom: 4,
    textAlign: 'center',
  },
  itemType: {
    fontSize: 10,
    color: '#6B7280',
    fontFamily: 'Inter-Medium',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 3,
    textAlign: 'center',
  },
  itemStatus: {
    alignItems: 'center',
    marginTop: 8,
  },
  itemPosition: {
    fontSize: 10,
    color: '#6B7280',
    fontFamily: 'Inter-Medium',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  noGroupsContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noGroupsText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#6B7280',
    marginBottom: 8,
    textAlign: 'center',
  },
  noGroupsSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
});
