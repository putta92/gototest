import { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import DebugLogger from '@/utils/debugLogger';

export default function IndexScreen() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (!loading && router && user !== undefined) {
      try {
        DebugLogger.log('IndexScreen: Navigation check', { 
          hasUser: !!user, 
          segments: segments.join('/'),
          loading 
        });
        
        const inAuthGroup = segments[0] === '(auth)';
        
        if (user) {
          // User is authenticated, redirect to main app
          DebugLogger.log('IndexScreen: User authenticated, redirecting to tabs');
          if (inAuthGroup || segments.length <= 1) {
            router.replace('/(tabs)');
          }
        } else {
          // User is not authenticated, redirect to login
          DebugLogger.log('IndexScreen: User not authenticated, redirecting to login');
          if (!inAuthGroup || segments.length <= 1) {
            router.replace('/(auth)/login');
          }
        }
      } catch (error) {
        DebugLogger.error('IndexScreen: Navigation error:', error);
        // Fallback navigation
        try {
          router.replace('/(auth)/login');
        } catch (fallbackError) {
          DebugLogger.error('IndexScreen: Fallback navigation failed:', fallbackError);
        }
      }
    }
  }, [user, loading, router, segments]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.text}>Loading...</Text>
      </View>
    );
  }

  // Show loading while navigation is being handled
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#2563EB" />
      <Text style={styles.text}>Initializing...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  text: {
    marginTop: 16,
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
  },
});