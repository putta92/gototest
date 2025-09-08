import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { Shield, TriangleAlert as AlertTriangle } from 'lucide-react-native';

interface RoleGuardProps {
  allowedRoles: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function RoleGuard({ allowedRoles, children, fallback }: RoleGuardProps) {
  const { user, isRole } = useAuth();

  if (!user) {
    return fallback || (
      <View style={styles.container}>
        <Shield size={48} color="#DC2626" />
        <Text style={styles.title}>Authentication Required</Text>
        <Text style={styles.message}>Please sign in to access this content.</Text>
      </View>
    );
  }

  const hasAccess = allowedRoles.some(role => isRole(role.toLowerCase()));
  
  if (!hasAccess) {
    return fallback || (
      <View style={styles.container}>
        <AlertTriangle size={48} color="#F59E0B" />
        <Text style={styles.title}>Access Denied</Text>
        <Text style={styles.message}>
          You don't have permission to access this content.
        </Text>
        <Text style={styles.roleText}>
          Required roles: {allowedRoles.join(', ')}
        </Text>
        <Text style={styles.userRoleText}>
          Your role: {user.role}
        </Text>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#F9FAFB',
  },
  title: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 16,
  },
  roleText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#374151',
    textAlign: 'center',
    marginBottom: 4,
  },
  userRoleText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
    textAlign: 'center',
  },
});