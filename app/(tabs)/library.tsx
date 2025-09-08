import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Image,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { ContentAssignmentService } from '@/services/contentAssignmentService';
import BuyNowModal from '@/components/BuyNowModal';
import { BookOpen, Play, FileText, Search, Filter, X, Clock, User, DollarSign, Star, CircleCheck as CheckCircle, Eye, ShoppingCart, Download, Package as FileType } from 'lucide-react-native';

interface ContentItem {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'pdf';
  categoryName: string;
  thumbnailUrl?: string;
  duration?: number;
  pageCount?: number;
  isPaid?: boolean;
  price?: number;
  isPremium?: boolean;
  hasAccess?: boolean;
  createdAt: Date;
  authorName?: string;
  tags?: string[];
}

export default function LibraryScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'videos' | 'pdfs'>('videos');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [content, setContent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [previewContent, setPreviewContent] = useState<ContentItem | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showBuyNow, setShowBuyNow] = useState(false);
  const [selectedContentForPurchase, setSelectedContentForPurchase] = useState<ContentItem | null>(null);

  const loadContent = async () => {
    setLoading(true);
    try {
      // Mock content data (in real app, this would come from your backend)
      const mockContent: ContentItem[] = [
        {
          id: '1',
          title: 'Complete React Native Course',
          description: 'Learn React Native from scratch with this comprehensive video course covering all the fundamentals and advanced concepts.',
          type: 'video',
          categoryName: 'Mobile Development',
          thumbnailUrl: 'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=400',
          duration: 180,
          isPaid: true,
          price: 49.99,
          isPremium: true,
          hasAccess: false,
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          authorName: 'Sarah Johnson',
          tags: ['react-native', 'mobile', 'javascript']
        },
        {
          id: '2',
          title: 'JavaScript Fundamentals',
          description: 'Master JavaScript basics with this beginner-friendly video series.',
          type: 'video',
          categoryName: 'Programming',
          thumbnailUrl: 'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=400',
          duration: 120,
          isPaid: false,
          isPremium: false,
          hasAccess: true,
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          authorName: 'Mike Chen',
          tags: ['javascript', 'programming', 'basics']
        },
        {
          id: '3',
          title: 'Advanced UI/UX Design Patterns',
          description: 'A comprehensive guide to modern UI/UX design patterns and best practices.',
          type: 'pdf',
          categoryName: 'Design',
          thumbnailUrl: 'https://images.pexels.com/photos/1181472/pexels-photo-1181472.jpeg?auto=compress&cs=tinysrgb&w=400',
          pageCount: 156,
          isPaid: true,
          price: 29.99,
          isPremium: true,
          hasAccess: true,
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          authorName: 'Emily Davis',
          tags: ['design', 'ui', 'ux', 'patterns']
        },
        {
          id: '4',
          title: 'CSS Grid and Flexbox Guide',
          description: 'Complete reference guide for CSS Grid and Flexbox layout systems.',
          type: 'pdf',
          categoryName: 'Web Development',
          pageCount: 89,
          isPaid: false,
          isPremium: false,
          hasAccess: true,
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          authorName: 'Alex Rodriguez',
          tags: ['css', 'layout', 'web', 'grid', 'flexbox']
        },
        {
          id: '5',
          title: 'Node.js Backend Development',
          description: 'Learn to build scalable backend applications with Node.js and Express.',
          type: 'video',
          categoryName: 'Backend Development',
          thumbnailUrl: 'https://images.pexels.com/photos/1181263/pexels-photo-1181263.jpeg?auto=compress&cs=tinysrgb&w=400',
          duration: 240,
          isPaid: true,
          price: 79.99,
          isPremium: true,
          hasAccess: false,
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          authorName: 'David Kim',
          tags: ['nodejs', 'backend', 'express', 'server']
        }
      ];

      // Filter by type
      const filteredContent = mockContent.filter(item => item.type === activeTab.slice(0, -1) as 'video' | 'pdf');
      
      // Apply search filter
      let filtered = filteredContent;
      if (searchQuery.trim()) {
        filtered = filtered.filter(item =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
        );
      }

      // Apply price filter
      if (priceFilter === 'free') {
        filtered = filtered.filter(item => !item.isPaid);
      } else if (priceFilter === 'paid') {
        filtered = filtered.filter(item => item.isPaid);
      }

      setContent(filtered);
    } catch (error) {
      console.error('Error loading content:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, [activeTab, searchQuery, priceFilter]);

  const onRefresh = () => {
    setRefreshing(true);
    loadContent();
  };

  const handleContentPress = (item: ContentItem) => {
    if (user?.role === 'student' && item.isPaid && !item.hasAccess) {
      // Show preview for paid content without access
      setPreviewContent(item);
      setShowPreview(true);
    } else {
      // Navigate to content or handle access granted
      console.log('Navigate to content:', item.id);
    }
  };

  const handlePurchase = (item: ContentItem) => {
    // Mock payment config for demo
    const itemWithPaymentConfig = {
      ...item,
      paymentConfig: {
        enabled: true,
        paymentLinks: [
          {
            id: '1',
            title: 'PayPal',
            url: 'https://paypal.me/example',
            icon: 'paypal'
          },
          {
            id: '2',
            title: 'Credit Card Payment',
            url: 'https://buy.stripe.com/example',
            icon: 'credit-card'
          }
        ],
        paymentImages: [
          {
            id: '1',
            title: 'Mobile Payment QR',
            url: 'https://images.pexels.com/photos/8369648/pexels-photo-8369648.jpeg?auto=compress&cs=tinysrgb&w=400',
            description: 'Scan this QR code with your mobile payment app'
          }
        ],
        instructions: 'Choose your preferred payment method below. For QR code payments, scan the code with your mobile payment app. After payment, contact us with your confirmation.',
        contactInfo: {
          email: 'support@gotoexam.com',
          phone: '+1 (555) 123-4567',
          website: 'https://gotoexam.com'
        }
      }
    };
    
    setSelectedContentForPurchase(itemWithPaymentConfig);
    setShowPreview(false);
    setShowBuyNow(true);
  };

  const getContentIcon = (type: 'video' | 'pdf') => {
    return type === 'video' ? Play : FileText;
  };

  const getContentColor = (type: 'video' | 'pdf') => {
    return type === 'video' ? '#DC2626' : '#059669';
  };

  const renderContentCard = (item: ContentItem) => {
    const IconComponent = getContentIcon(item.type);
    const iconColor = getContentColor(item.type);

    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.contentCard,
          item.isPaid && !item.hasAccess && styles.contentCardLocked
        ]}
        onPress={() => handleContentPress(item)}
      >
        <View style={styles.contentThumbnail}>
          {item.thumbnailUrl ? (
            <Image source={{ uri: item.thumbnailUrl }} style={styles.thumbnailImage} />
          ) : (
            <View style={[styles.thumbnailPlaceholder, { backgroundColor: `${iconColor}15` }]}>
              <IconComponent size={32} color={iconColor} />
            </View>
          )}
          
          <View style={styles.contentBadges}>
            {item.isPaid && (
              <View style={styles.priceBadge}>
                <DollarSign size={10} color="#FFFFFF" />
                <Text style={styles.priceText}>${item.price}</Text>
              </View>
            )}
            {item.isPremium && (
              <View style={styles.premiumBadge}>
                <Star size={10} color="#F59E0B" />
              </View>
            )}
            {item.hasAccess && item.isPaid && (
              <View style={styles.accessBadge}>
                <CheckCircle size={10} color="#FFFFFF" />
              </View>
            )}
          </View>
        </View>

        <View style={styles.contentInfo}>
          <Text style={styles.contentTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.contentDescription} numberOfLines={3}>
            {item.description}
          </Text>
          
          <View style={styles.contentMeta}>
            <Text style={styles.contentCategory}>{item.categoryName}</Text>
            <View style={styles.contentStats}>
              <IconComponent size={14} color="#6B7280" />
              <Text style={styles.contentStatText}>
                {item.type === 'video' ? `${item.duration} min` : `${item.pageCount} pages`}
              </Text>
            </View>
          </View>

          {item.authorName && (
            <View style={styles.authorInfo}>
              <User size={12} color="#6B7280" />
              <Text style={styles.authorName}>{item.authorName}</Text>
            </View>
          )}

          {item.isPaid && !item.hasAccess && user?.role === 'student' && (
            <View style={styles.previewIndicator}>
              <Eye size={14} color="#2563EB" />
              <Text style={styles.previewText}>Tap to preview</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Library</Text>
        <Text style={styles.subtitle}>Your learning resources</Text>
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'videos' && styles.activeTab]}
          onPress={() => setActiveTab('videos')}
        >
          <Play size={20} color={activeTab === 'videos' ? '#FFFFFF' : '#6B7280'} />
          <Text style={[styles.tabText, activeTab === 'videos' && styles.activeTabText]}>
            Videos
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'pdfs' && styles.activeTab]}
          onPress={() => setActiveTab('pdfs')}
        >
          <FileText size={20} color={activeTab === 'pdfs' ? '#FFFFFF' : '#6B7280'} />
          <Text style={[styles.tabText, activeTab === 'pdfs' && styles.activeTabText]}>
            PDFs
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search and Filters */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search size={20} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            placeholder={`Search ${activeTab}...`}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
        </View>
        
        <View style={styles.filterRow}>
          <View style={styles.priceFilters}>
            {['all', 'free', 'paid'].map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterChip,
                  priceFilter === filter && styles.filterChipActive
                ]}
                onPress={() => setPriceFilter(filter as any)}
              >
                <Text style={[
                  styles.filterChipText,
                  priceFilter === filter && styles.filterChipTextActive
                ]}>
                  {filter === 'all' ? 'All' : filter === 'free' ? 'Free' : 'Paid'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Content Grid */}
      <ScrollView
        style={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.contentGrid}>
          {content.map(renderContentCard)}
        </View>
        
        {content.length === 0 && !loading && (
          <View style={styles.emptyState}>
            {activeTab === 'videos' ? (
              <Play size={48} color="#9CA3AF" />
            ) : (
              <FileText size={48} color="#9CA3AF" />
            )}
            <Text style={styles.emptyStateTitle}>No {activeTab} Found</Text>
            <Text style={styles.emptyStateDescription}>
              {searchQuery || priceFilter !== 'all' 
                ? 'Try adjusting your search or filters'
                : `Check back later for new ${activeTab}.`}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Preview Modal */}
      <Modal
        visible={showPreview}
        animationType="slide"
        transparent
        onRequestClose={() => setShowPreview(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.previewModal}>
            <View style={styles.previewHeader}>
              <Text style={styles.previewTitle}>
                {previewContent?.type === 'video' ? 'Video' : 'PDF'} Preview
              </Text>
              <TouchableOpacity onPress={() => setShowPreview(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            {previewContent && (
              <ScrollView style={styles.previewContent}>
                <View style={styles.previewThumbnail}>
                  {previewContent.thumbnailUrl ? (
                    <Image source={{ uri: previewContent.thumbnailUrl }} style={styles.previewImage} />
                  ) : (
                    <View style={[styles.previewPlaceholder, { backgroundColor: `${getContentColor(previewContent.type)}15` }]}>
                      {React.createElement(getContentIcon(previewContent.type), {
                        size: 48,
                        color: getContentColor(previewContent.type)
                      })}
                    </View>
                  )}
                  
                  {previewContent.type === 'video' && (
                    <View style={styles.playOverlay}>
                      <Play size={32} color="#FFFFFF" />
                    </View>
                  )}
                </View>
                
                <View style={styles.previewDetails}>
                  <Text style={styles.previewContentTitle}>{previewContent.title}</Text>
                  <Text style={styles.previewContentDescription}>
                    {previewContent.description}
                  </Text>
                  
                  <View style={styles.previewStats}>
                    <View style={styles.previewStat}>
                      {React.createElement(getContentIcon(previewContent.type), {
                        size: 20,
                        color: '#2563EB'
                      })}
                      <Text style={styles.previewStatText}>
                        {previewContent.type === 'video' 
                          ? `${previewContent.duration} minutes` 
                          : `${previewContent.pageCount} pages`}
                      </Text>
                    </View>
                    <View style={styles.previewStat}>
                      <User size={20} color="#2563EB" />
                      <Text style={styles.previewStatText}>
                        {previewContent.authorName}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.previewPricing}>
                    <Text style={styles.previewPriceLabel}>Price</Text>
                    <Text style={styles.previewPrice}>${previewContent.price}</Text>
                  </View>
                  
                  <View style={styles.previewSample}>
                    <Text style={styles.previewSampleTitle}>
                      {previewContent.type === 'video' ? 'Video Preview' : 'Sample Content'}
                    </Text>
                    <Text style={styles.previewSampleText}>
                      {previewContent.type === 'video' 
                        ? 'Watch the first 2 minutes of this video to get a feel for the content and teaching style.'
                        : 'Preview the first 3 pages of this PDF to see the quality and depth of the content.'}
                    </Text>
                    
                    {previewContent.type === 'video' && (
                      <TouchableOpacity style={styles.previewButton}>
                        <Play size={16} color="#2563EB" />
                        <Text style={styles.previewButtonText}>Play Preview</Text>
                      </TouchableOpacity>
                    )}
                    
                    {previewContent.type === 'pdf' && (
                      <TouchableOpacity style={styles.previewButton}>
                        <FileType size={16} color="#2563EB" />
                        <Text style={styles.previewButtonText}>View Sample Pages</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Floating Buy Button */}
      {showPreview && previewContent && (
        <View style={styles.floatingButtonContainer}>
          <TouchableOpacity
            style={styles.buyButton}
            onPress={() => handlePurchase(previewContent)}
          >
            <ShoppingCart size={20} color="#FFFFFF" />
            <Text style={styles.buyButtonText}>
              Buy Now - ${previewContent.price}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Buy Now Modal */}
      <BuyNowModal
        visible={showBuyNow}
        content={selectedContentForPurchase ? {
          id: selectedContentForPurchase.id,
          title: selectedContentForPurchase.title,
          price: selectedContentForPurchase.price || 0,
          type: selectedContentForPurchase.type,
          paymentConfig: selectedContentForPurchase.paymentConfig,
          thumbnailUrl: selectedContentForPurchase.thumbnailUrl
        } : null}
        onClose={() => setShowBuyNow(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingHorizontal: 24,
    paddingVertical: 8,
    gap: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  activeTab: {
    backgroundColor: '#2563EB',
  },
  tabText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#6B7280',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  searchContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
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
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceFilters: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  filterChipText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#374151',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  contentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    paddingBottom: 20,
  },
  contentCard: {
    width: '48%',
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
  contentCardLocked: {
    borderColor: '#F59E0B',
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  contentThumbnail: {
    position: 'relative',
    height: 120,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F3F4F6',
  },
  thumbnailPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentBadges: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    gap: 4,
  },
  priceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 2,
  },
  priceText: {
    fontSize: 10,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  premiumBadge: {
    backgroundColor: '#FEF3C7',
    padding: 4,
    borderRadius: 4,
  },
  accessBadge: {
    backgroundColor: '#10B981',
    padding: 4,
    borderRadius: 4,
  },
  contentInfo: {
    padding: 16,
  },
  contentTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 8,
    minHeight: 44,
  },
  contentDescription: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 12,
    minHeight: 60,
  },
  contentMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  contentCategory: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
    flex: 1,
  },
  contentStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  contentStatText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  authorName: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  previewIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingVertical: 8,
    backgroundColor: '#EBF2FF',
    borderRadius: 8,
    gap: 6,
  },
  previewText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#2563EB',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateDescription: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  previewModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    minHeight: '70%',
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  previewTitle: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
  },
  previewContent: {
    flex: 1,
    paddingBottom: 100,
  },
  previewThumbnail: {
    position: 'relative',
    height: 200,
    backgroundColor: '#F3F4F6',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewDetails: {
    padding: 24,
  },
  previewContentTitle: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  previewContentDescription: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    lineHeight: 24,
    marginBottom: 24,
  },
  previewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
  },
  previewStat: {
    alignItems: 'center',
    gap: 8,
  },
  previewStatText: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#374151',
    textAlign: 'center',
  },
  previewPricing: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
  },
  previewPriceLabel: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: '#92400E',
  },
  previewPrice: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#92400E',
  },
  previewSample: {
    marginBottom: 24,
  },
  previewSampleTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 12,
  },
  previewSampleText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  previewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EBF2FF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    gap: 8,
  },
  previewButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#2563EB',
  },
  floatingButtonContainer: {
    position: 'absolute',
    bottom: 20,
    left: 24,
    right: 24,
    zIndex: 1000,
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
    gap: 12,
  },
  buyButtonText: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
});