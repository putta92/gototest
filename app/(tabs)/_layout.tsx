import { Tabs } from 'expo-router';
import { Chrome as Home, BookOpen, Library, User, ChartBar as BarChart3, Clock } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';

export default function TabLayout() {
  const { user } = useAuth();
  
  // Always show all tabs, regardless of user role
  const tabs = [
    {
      name: 'index',
      title: 'Home',
      icon: Home,
    },
    {
      name: 'exams',
      title: 'Exams',
      icon: BookOpen,
    },
    {
      name: 'library',
      title: 'Library',
      icon: Library,
    },
    {
      name: 'read-later',
      title: 'Read Later',
      icon: Clock,
    },
    {
      name: 'analytics',
      title: 'Analytics',
      icon: BarChart3,
    },
    {
      name: 'profile',
      title: 'Profile',
      icon: User,
    },
  ];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          paddingTop: 8,
          paddingBottom: 8,
          height: 80,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontFamily: 'Inter-Medium',
          marginTop: 4,
        },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ size, color }) => (
              <tab.icon size={size || 24} color={color || '#6B7280'} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}