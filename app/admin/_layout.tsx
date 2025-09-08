import React from 'react';
import { Stack } from 'expo-router';
import AdminSidebar from '@/components/AdminSidebar';

export default function AdminLayout() {
  return (
    <AdminSidebar>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ title: 'Admin Dashboard' }} />
        <Stack.Screen name="dashboard" options={{ title: 'Dashboard' }} />
        <Stack.Screen name="users" options={{ title: 'User Management' }} />
        <Stack.Screen name="exams" options={{ title: 'Exam Management' }} />
        <Stack.Screen name="videos" options={{ title: 'Video Management' }} />
        <Stack.Screen name="content" options={{ title: 'Content Management' }} />
        <Stack.Screen name="create-notes" options={{ title: 'Create Notes' }} />
        <Stack.Screen name="create-exam" options={{ title: 'Create Exam' }} />
        <Stack.Screen name="notes-bundles" options={{ title: 'Notes Bundles' }} />
        <Stack.Screen name="bundles" options={{ title: 'Bundle Management' }} />
        <Stack.Screen name="assign-content" options={{ title: 'Assign Content' }} />
        <Stack.Screen name="recruitment-titles" options={{ title: 'Recruitment Titles' }} />
        <Stack.Screen name="hero-banners" options={{ title: 'Hero Banners' }} />
        <Stack.Screen name="blog" options={{ title: 'Blog Management' }} />
        <Stack.Screen name="analytics" options={{ title: 'Analytics' }} />
        <Stack.Screen name="mock-tests" options={{ title: 'Mock Tests' }} />
        <Stack.Screen name="groups/[titleId]" options={{ title: 'Groups' }} />
        <Stack.Screen name="materials/[groupId]" options={{ title: 'Materials' }} />
      </Stack>
    </AdminSidebar>
  );
}