import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import {
  Home,
  Users,
  BookOpen,
  Video,
  FileText,
  Package,
  Send,
  Briefcase,
  Image,
  MessageSquare,
  BarChart3,
  ClipboardList,
  Menu,
  X,
} from 'lucide-react-native';

interface AdminSidebarProps {
  children: React.ReactNode;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: Home,
      path: '/admin/dashboard',
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
      path: '/admin/analytics',
    },
    {
      id: 'users',
      label: 'Users',
      icon: Users,
      path: '/admin/users',
    },
    {
      id: 'exams',
      label: 'Exams',
      icon: BookOpen,
      path: '/admin/exams',
    },
    {
      id: 'mock-tests',
      label: 'Mock Tests',
      icon: ClipboardList,
      path: '/admin/mock-tests',
    },
    {
      id: 'content',
      label: 'Content',
      icon: FileText,
      path: '/admin/content',
    },
    {
      id: 'bundles',
      label: 'Bundles',
      icon: Package,
      path: '/admin/bundles',
    },
    {
      id: 'notes-bundles',
      label: 'Notes Bundles',
      icon: FileText,
      path: '/admin/notes-bundles',
    },
    {
      id: 'assign-content',
      label: 'Assign Content',
      icon: Send,
      path: '/admin/assign-content',
    },
    {
      id: 'recruitment-titles',
      label: 'Recruitment Titles',
      icon: Briefcase,
      path: '/admin/recruitment-titles',
    },
    {
      id: 'hero-banners',
      label: 'Hero Banners',
      icon: Image,
      path: '/admin/hero-banners',
    },
    {
      id: 'blog',
      label: 'Blog',
      icon: MessageSquare,
      path: '/admin/blog',
    },
  ];

  const handleNavigation = (path: string) => {
    router.push(path as any);
  };

  const isActive = (path: string) => {
    return pathname === path || pathname.startsWith(path + '/');
  };

  if (Platform.OS === 'web') {
    return (
      <View style={styles.webContainer}>
        <View style={[styles.sidebar, isCollapsed && styles.sidebarCollapsed]}>
          <View style={styles.sidebarHeader}>
            <TouchableOpacity
              style={styles.toggleButton}
              onPress={() => setIsCollapsed(!isCollapsed)}
            >
              {isCollapsed ? <Menu size={20} color="#FFFFFF" /> : <X size={20} color="#FFFFFF" />}
            </TouchableOpacity>
            {!isCollapsed && (
              <Text style={styles.sidebarTitle}>DASHMIN</Text>
            )}
          </View>
          
          <ScrollView style={styles.menuContainer}>
            <Text style={styles.menuSectionTitle}>NAVIGATION</Text>
            {menuItems.map((item) => {
              const IconComponent = item.icon;
              const active = isActive(item.path);
              
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.menuItem, active && styles.menuItemActive]}
                  onPress={() => handleNavigation(item.path)}
                >
                  <IconComponent size={20} color={active ? "#FFFFFF" : "#9CA3AF"} />
                  {!isCollapsed && (
                    <>
                      <Text style={[styles.menuItemText, active && styles.menuItemTextActive]}>
                        {item.label}
                      </Text>
                      {active && <Text style={styles.menuItemArrow}>→</Text>}
                    </>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
        
        <View style={[styles.mainContent, isCollapsed && styles.mainContentCollapsed]}>
          {children}
        </View>
      </View>
    );
  }

  // Mobile layout - just render children without sidebar
  return <>{children}</>;
};

const styles = StyleSheet.create({
  webContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
  },
  sidebar: {
    width: 280,
    backgroundColor: '#1E293B',
    minHeight: '100vh',
    transition: 'width 0.3s ease',
  },
  sidebarCollapsed: {
    width: 80,
  },
  sidebarHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#334155',
  },
  sidebarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 12,
  },
  menuContainer: {
    flex: 1,
    paddingTop: 20,
  },
  menuSectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginHorizontal: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  menuItemActive: {
    backgroundColor: '#3B82F6',
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#9CA3AF',
    marginLeft: 12,
    flex: 1,
  },
  menuItemTextActive: {
    color: '#FFFFFF',
  },
  menuItemArrow: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  mainContent: {
    flex: 1,
    marginLeft: 0,
    transition: 'margin-left 0.3s ease',
  },
  mainContentCollapsed: {
    marginLeft: 0,
  },
});

export default AdminSidebar;



