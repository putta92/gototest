import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Image,
  Linking,
  Alert,
} from 'react-native';
import { X, ShoppingCart, ExternalLink, Copy, CircleCheck as CheckCircle, CreditCard, Globe, QrCode, Phone, Mail, Info } from 'lucide-react-native';

interface PaymentConfig {
  enabled: boolean;
  paymentLinks: Array<{
    id: string;
    title: string;
    url: string;
    icon: string;
  }>;
  paymentImages: Array<{
    id: string;
    title: string;
    url: string;
    description: string;
  }>;
  instructions: string;
  contactInfo: {
    email?: string;
    phone?: string;
    website?: string;
  };
}

interface ContentItem {
  id: string;
  title: string;
  price: number;
  type: 'exam' | 'video' | 'pdf';
  paymentConfig?: PaymentConfig;
  thumbnailUrl?: string;
}

interface BuyNowModalProps {
  visible: boolean;
  content: ContentItem | null;
  onClose: () => void;
}

export default function BuyNowModal({ visible, content, onClose }: BuyNowModalProps) {
  const [copiedText, setCopiedText] = useState<string | null>(null);

  if (!content || !content.paymentConfig?.enabled) {
    return null;
  }

  const { paymentConfig } = content;

  const handleLinkPress = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Unable to open this link');
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to open this link');
    }
  };

  const handleCopy = async (text: string, label: string) => {
    // In a real app, you'd use a clipboard library like @react-native-clipboard/clipboard
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
    Alert.alert('Copied', `${label} copied to clipboard`);
  };

  const getPaymentIcon = (iconName: string) => {
    switch (iconName.toLowerCase()) {
      case 'paypal':
        return <CreditCard size={20} color="#0070BA" />;
      case 'stripe':
        return <CreditCard size={20} color="#635BFF" />;
      case 'credit-card':
        return <CreditCard size={20} color="#2563EB" />;
      case 'bank':
        return <CreditCard size={20} color="#059669" />;
      case 'website':
        return <Globe size={20} color="#2563EB" />;
      case 'qr-code':
        return <QrCode size={20} color="#6B7280" />;
      default:
        return <ShoppingCart size={20} color="#2563EB" />;
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Text style={styles.modalTitle}>Purchase Content</Text>
              <Text style={styles.modalSubtitle}>Complete your purchase</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Content Info */}
            <View style={styles.contentInfo}>
              {content.thumbnailUrl && (
                <Image source={{ uri: content.thumbnailUrl }} style={styles.contentThumbnail} />
              )}
              <View style={styles.contentDetails}>
                <Text style={styles.contentTitle}>{content.title}</Text>
                <Text style={styles.contentType}>{content.type.toUpperCase()}</Text>
                <View style={styles.priceContainer}>
                  <Text style={styles.priceLabel}>Price:</Text>
                  <Text style={styles.price}>${content.price}</Text>
                </View>
              </View>
            </View>

            {/* Payment Methods */}
            {paymentConfig.paymentLinks.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Payment Methods</Text>
                <View style={styles.paymentMethods}>
                  {paymentConfig.paymentLinks.map((link) => (
                    <TouchableOpacity
                      key={link.id}
                      style={styles.paymentMethod}
                      onPress={() => handleLinkPress(link.url)}
                    >
                      <View style={styles.paymentMethodIcon}>
                        {getPaymentIcon(link.icon)}
                      </View>
                      <Text style={styles.paymentMethodTitle}>{link.title}</Text>
                      <ExternalLink size={16} color="#6B7280" />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Payment Images/QR Codes */}
            {paymentConfig.paymentImages.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Payment Information</Text>
                <View style={styles.paymentImages}>
                  {paymentConfig.paymentImages.map((paymentImage) => (
                    <View key={paymentImage.id} style={styles.paymentImageCard}>
                      <Text style={styles.paymentImageTitle}>{paymentImage.title}</Text>
                      <Image source={{ uri: paymentImage.url }} style={styles.paymentImage} />
                      <Text style={styles.paymentImageDescription}>
                        {paymentImage.description}
                      </Text>
                      <TouchableOpacity
                        style={styles.copyButton}
                        onPress={() => handleCopy(paymentImage.url, 'Image URL')}
                      >
                        {copiedText === paymentImage.url ? (
                          <CheckCircle size={16} color="#10B981" />
                        ) : (
                          <Copy size={16} color="#6B7280" />
                        )}
                        <Text style={styles.copyButtonText}>
                          {copiedText === paymentImage.url ? 'Copied!' : 'Copy Image URL'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Instructions */}
            {paymentConfig.instructions && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Payment Instructions</Text>
                <View style={styles.instructionsCard}>
                  <Info size={20} color="#2563EB" />
                  <Text style={styles.instructions}>{paymentConfig.instructions}</Text>
                </View>
              </View>
            )}

            {/* Contact Information */}
            {(paymentConfig.contactInfo.email || paymentConfig.contactInfo.phone || paymentConfig.contactInfo.website) && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Contact Information</Text>
                <View style={styles.contactInfo}>
                  {paymentConfig.contactInfo.email && (
                    <TouchableOpacity
                      style={styles.contactItem}
                      onPress={() => handleLinkPress(`mailto:${paymentConfig.contactInfo.email}`)}
                    >
                      <Mail size={20} color="#2563EB" />
                      <Text style={styles.contactText}>{paymentConfig.contactInfo.email}</Text>
                      <ExternalLink size={16} color="#6B7280" />
                    </TouchableOpacity>
                  )}
                  
                  {paymentConfig.contactInfo.phone && (
                    <TouchableOpacity
                      style={styles.contactItem}
                      onPress={() => handleLinkPress(`tel:${paymentConfig.contactInfo.phone}`)}
                    >
                      <Phone size={20} color="#2563EB" />
                      <Text style={styles.contactText}>{paymentConfig.contactInfo.phone}</Text>
                      <ExternalLink size={16} color="#6B7280" />
                    </TouchableOpacity>
                  )}
                  
                  {paymentConfig.contactInfo.website && (
                    <TouchableOpacity
                      style={styles.contactItem}
                      onPress={() => handleLinkPress(paymentConfig.contactInfo.website!)}
                    >
                      <Globe size={20} color="#2563EB" />
                      <Text style={styles.contactText}>{paymentConfig.contactInfo.website}</Text>
                      <ExternalLink size={16} color="#6B7280" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}

            {/* Important Notice */}
            <View style={styles.noticeCard}>
              <Info size={20} color="#F59E0B" />
              <View style={styles.noticeContent}>
                <Text style={styles.noticeTitle}>Important Notice</Text>
                <Text style={styles.noticeText}>
                  After completing your payment, please contact us with your payment confirmation. 
                  Access to the content will be granted within 24 hours of payment verification.
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Need help? Contact our support team for assistance.
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '100%',
    maxWidth: 500,
    maxHeight: '90%',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#F8FAFC',
  },
  headerContent: {
    flex: 1,
  },
  modalTitle: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  closeButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    marginLeft: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  contentInfo: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  contentThumbnail: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    marginRight: 16,
  },
  contentDetails: {
    flex: 1,
  },
  contentTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  contentType: {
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
  priceLabel: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: '#374151',
  },
  price: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#059669',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 16,
  },
  paymentMethods: {
    gap: 12,
  },
  paymentMethod: {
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
  paymentMethodIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  paymentMethodTitle: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
  },
  paymentImages: {
    gap: 16,
  },
  paymentImageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  paymentImageTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 12,
  },
  paymentImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    marginBottom: 12,
  },
  paymentImageDescription: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 12,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  copyButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#374151',
  },
  instructionsCard: {
    flexDirection: 'row',
    backgroundColor: '#EBF2FF',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#2563EB',
  },
  instructions: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#1F2937',
    lineHeight: 24,
    marginLeft: 12,
  },
  contactInfo: {
    gap: 12,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  contactText: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#1F2937',
    marginLeft: 12,
  },
  noticeCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FED7AA',
    marginBottom: 24,
  },
  noticeContent: {
    flex: 1,
    marginLeft: 12,
  },
  noticeTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#92400E',
    marginBottom: 8,
  },
  noticeText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#92400E',
    lineHeight: 20,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#F8FAFC',
  },
  footerText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
  },
});