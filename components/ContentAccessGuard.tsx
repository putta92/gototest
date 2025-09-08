import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useContentAccess } from '@/hooks/useContentAccess';
import { useAuth } from '@/contexts/AuthContext';
import { Lock, Clock, User, CreditCard, CircleAlert as AlertCircle, Calendar } from 'lucide-react-native';

interface ContentAccessGuardProps {
  contentId: string;
  contentType: 'exam' | 'video' | 'pdf';
  children: React.ReactNode;
  onPurchasePress?: () => void;
  onAccessDenied?: () => void;
}

export default function ContentAccessGuard({
  contentId,
  contentType,
  children,
  onPurchasePress,
  onAccessDenied
}: ContentAccessGuardProps) {
  const { user } = useAuth();
  const { hasAccess, reason, assignment, expiryDate, loading, error } = useContentAccess({
    contentId,
    contentType,
    autoCheck: true
  });

  // Super admin, admin, and teacher should always have access
  if (user && (user.role === 'superadmin' || user.role === 'admin' || user.role === 'teacher')) {
    return <>{children}</>;
  }

  React.useEffect(() => {
    if (!loading && !hasAccess && onAccessDenied) {
      onAccessDenied();
    }
  }, [loading, hasAccess, onAccessDenied]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Checking access...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <AlertCircle size={48} color="#DC2626" />
        <Text style={styles.errorTitle}>Access Check Failed</Text>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (hasAccess) {
    // Show expiry warning for assigned content
    if (reason === 'assigned' && assignment && expiryDate) {
      const daysUntilExpiry = Math.ceil((expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilExpiry <= 7) {
        return (
          <View style={styles.container}>
            <View style={styles.expiryWarning}>
              <Calendar size={20} color="#F59E0B" />
              <Text style={styles.expiryText}>
                Access expires in {daysUntilExpiry} day{daysUntilExpiry !== 1 ? 's' : ''}
              </Text>
            </View>
            {children}
          </View>
        );
      }
    }
    
    return <>{children}</>;
  }

  // Access denied - show appropriate message
  const getAccessDeniedContent = () => {
    switch (reason) {
      case 'denied':
        return (
          <View style={styles.accessDeniedContainer}>
            <Lock size={48} color="#DC2626" />
            <Text style={styles.accessDeniedTitle}>Access Required</Text>
            <Text style={styles.accessDeniedText}>
              This is premium content. Purchase access or contact your administrator.
            </Text>
            {onPurchasePress && (
              <TouchableOpacity style={styles.purchaseButton} onPress={onPurchasePress}>
                <CreditCard size={20} color="#FFFFFF" />
                <Text style={styles.purchaseButtonText}>Purchase Access</Text>
              </TouchableOpacity>
            )}
          </View>
        );
      
      default:
        return (
          <View style={styles.accessDeniedContainer}>
            <User size={48} color="#6B7280" />
            <Text style={styles.accessDeniedTitle}>Access Denied</Text>
            <Text style={styles.accessDeniedText}>
              You don't have access to this content.
            </Text>
          </View>
        );
    }
  };

  return getAccessDeniedContent();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: '#DC2626',
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  expiryWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  expiryText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#92400E',
  },
  accessDeniedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#F9FAFB',
  },
  accessDeniedTitle: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  accessDeniedText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  purchaseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563EB',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  purchaseButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#FFFFFF',
  },
});