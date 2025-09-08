import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { UserService } from '../../services/userService';
import { User } from '@/types/firebase';
import { 
  Plus,
  Search, 
  Filter, 
  Users,
  UserPlus,
  Edit,
  Trash2, 
  Shield, 
  GraduationCap,
  BookOpen,
} from 'lucide-react-native';

export default function UserManagement() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'student' | 'teacher' | 'admin' | 'superadmin'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [newUser, setNewUser] = useState({
    displayName: '',
    email: '',
    mobileNumber: '',
    role: 'student' as 'student' | 'teacher' | 'admin',
    password: '',
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      const usersData = await UserService.getUsers();
      console.log('Loaded users:', usersData.length, usersData);
      setUsers(usersData || []);
    } catch (error) {
      console.error('Error loading users:', error);
      showToast('Failed to load users', 'error');
      setUsers([]); // Set empty array on error to prevent crashes
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUsers();
    setRefreshing(false);
  };

  useEffect(() => {
      loadUsers();
  }, []);

  const filteredUsers = (users || []).filter(user => {
    if (!user) return false;
    const matchesSearch = 
      (user.displayName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.email || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterRole === 'all' || user.role === filterRole;
    const result = matchesSearch && matchesFilter;
    
    // Debug logging
    if (searchQuery) {
      console.log('Filtering user:', user.displayName, {
        searchQuery,
        matchesSearch,
        matchesFilter,
        result
      });
    }
    
    return result;
  });

  // Debug logging for user counts
  console.log('User counts:', {
    totalUsers: users.length,
    filteredUsers: filteredUsers.length,
    searchQuery,
    filterRole
  });

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'student':
        return GraduationCap;
      case 'teacher':
        return BookOpen;
      case 'admin':
      case 'superadmin':
        return Shield;
      default:
        return Users;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'student':
        return '#D97706';
      case 'teacher':
        return '#059669';
      case 'admin':
        return '#2563EB';
      case 'superadmin':
        return '#DC2626';
      default:
        return '#6B7280';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'student':
        return 'Student';
      case 'teacher':
        return 'Teacher';
      case 'admin':
        return 'Admin';
      case 'superadmin':
        return 'Super Admin';
      default:
        return role;
    }
  };

  const handleEdit = (user: User) => {
    showToast('Edit user functionality coming soon', 'info');
  };

  const handleDelete = (user: User) => {
    showToast('Delete user functionality coming soon', 'info');
  };

  const handleCreateUser = async () => {
    try {
      if (!newUser.displayName || !newUser.email || !newUser.password) {
        showToast('Please fill in all required fields', 'error');
        return;
      }

      setCreateLoading(true);
      
      // Create user in Firebase Auth and Firestore
      const userId = await UserService.createUser({
        displayName: newUser.displayName,
        email: newUser.email,
        mobileNumber: newUser.mobileNumber || undefined,
        role: newUser.role,
        subscription: 'free',
        isActive: true,
        isBanned: false,
        permissions: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      showToast('User created successfully', 'success');
      setShowCreateModal(false);
      setNewUser({
        displayName: '',
        email: '',
        mobileNumber: '',
        role: 'student',
        password: '',
      });
      
      // Reload users list
      await loadUsers();
    } catch (error) {
      console.error('Error creating user:', error);
      showToast('Failed to create user', 'error');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
    setNewUser({
      displayName: '',
      email: '',
      mobileNumber: '',
      role: 'student',
      password: '',
    });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

    return (
      <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
          {/* Header */}
          <View style={styles.header}>
          <View>
            <Text style={styles.title}>User Management</Text>
            <Text style={styles.subtitle}>
              Manage all platform users ({users.length} total, {filteredUsers.length} shown)
            </Text>
            </View>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowCreateModal(true)}
            >
              <UserPlus size={20} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add User</Text>
            </TouchableOpacity>
          </View>

        {/* Search and Filter */}
            <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
              <Search size={20} color="#6B7280" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search users..."
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery ? (
                <TouchableOpacity
                  onPress={() => setSearchQuery('')}
                  style={styles.clearButton}
                >
                  <Text style={styles.clearButtonText}>×</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          <TouchableOpacity style={styles.filterButton}>
            <Filter size={20} color="#6B7280" />
                    </TouchableOpacity>
              </View>
              
        {/* Filter Tabs */}
        <View style={styles.filterTabs}>
          {[
            { key: 'all', label: 'All' },
            { key: 'student', label: 'Students' },
            { key: 'teacher', label: 'Teachers' },
            { key: 'admin', label: 'Admins' },
          ].map((tab) => (
                    <TouchableOpacity
              key={tab.key}
                      style={[
                styles.filterTab,
                filterRole === tab.key && styles.filterTabActive
                      ]}
              onPress={() => setFilterRole(tab.key as any)}
                    >
                      <Text style={[
                styles.filterTabText,
                filterRole === tab.key && styles.filterTabTextActive
                      ]}>
                {tab.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

        {/* Users List */}
        <View style={styles.usersList}>
          {filteredUsers.map((user) => {
            const IconComponent = getRoleIcon(user.role);
            const roleColor = getRoleColor(user.role);
            
            return (
              <View key={user.id} style={styles.userCard}>
                <View style={styles.userHeader}>
                  <View style={styles.userInfo}>
                    <View style={[styles.roleIcon, { backgroundColor: `${roleColor}15` }]}>
                      <IconComponent size={20} color={roleColor} />
              </View>
                    <View style={styles.userDetails}>
                      <Text style={styles.userName}>{user.displayName}</Text>
                      <Text style={styles.userEmail}>{user.email}</Text>
            </View>
          </View>
                  <View style={styles.userStats}>
                    <View style={[
                      styles.roleBadge,
                      { backgroundColor: roleColor }
                    ]}>
                      <Text style={styles.roleBadgeText}>
                        {getRoleLabel(user.role)}
                </Text>
              </View>
                    <View style={[
                      styles.statusBadge,
                      { backgroundColor: user.isActive ? '#10B981' : '#EF4444' }
                    ]}>
                      <Text style={styles.statusText}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </Text>
              </View>
        </View>
              </View>
              
                <View style={styles.userMeta}>
                  <Text style={styles.metaText}>
                    Joined: {formatDate(user.createdAt)}
                </Text>
                  {user.lastLoginAt && (
                    <Text style={styles.metaText}>
                      Last login: {formatDate(user.lastLoginAt)}
                    </Text>
                  )}
              </View>
              
                <View style={styles.userActions}>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleEdit(user)}
                >
                    <Edit size={16} color="#3B82F6" />
                    <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => showToast('View details coming soon', 'info')}
                  >
                    <Users size={16} color="#6B7280" />
                    <Text style={styles.actionButtonText}>Details</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleDelete(user)}
                  >
                    <Trash2 size={16} color="#EF4444" />
                    <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
            );
          })}
          </View>

        {filteredUsers.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No users found</Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'No users have been created yet'}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Create User Modal */}
      {showCreateModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New User</Text>
              <TouchableOpacity onPress={handleCloseCreateModal}>
                <Text style={styles.modalCloseButton}>×</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter full name"
                  value={newUser.displayName}
                  onChangeText={(text) => setNewUser({ ...newUser, displayName: text })}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter email address"
                  value={newUser.email}
                  onChangeText={(text) => setNewUser({ ...newUser, email: text })}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mobile Number (Optional)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter mobile number"
                  value={newUser.mobileNumber}
                  onChangeText={(text) => setNewUser({ ...newUser, mobileNumber: text })}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter password"
                  value={newUser.password}
                  onChangeText={(text) => setNewUser({ ...newUser, password: text })}
                  secureTextEntry
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Role *</Text>
                <View style={styles.roleSelector}>
                  {[
                    { key: 'student', label: 'Student' },
                    { key: 'teacher', label: 'Teacher' },
                    { key: 'admin', label: 'Admin' },
                  ].map((role) => (
                    <TouchableOpacity
                      key={role.key}
                      style={[
                        styles.roleOption,
                        newUser.role === role.key && styles.roleOptionActive
                      ]}
                      onPress={() => setNewUser({ ...newUser, role: role.key as any })}
                    >
                      <Text style={[
                        styles.roleOptionText,
                        newUser.role === role.key && styles.roleOptionTextActive
                      ]}>
                        {role.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCloseCreateModal}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.createButton, createLoading && styles.createButtonDisabled]}
                onPress={handleCreateUser}
                disabled={createLoading}
              >
                <Text style={styles.createButtonText}>
                  {createLoading ? 'Creating...' : 'Create User'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 24,
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 16,
    color: '#1F2937',
  },
  clearButton: {
    padding: 8,
    marginRight: 8,
  },
  clearButtonText: {
    fontSize: 18,
    color: '#6B7280',
    fontWeight: 'bold',
  },
  filterButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  filterTabs: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#F3F4F6',
  },
  filterTabActive: {
    backgroundColor: '#3B82F6',
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  usersList: {
    padding: 24,
  },
  userCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  roleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
  userStats: {
    alignItems: 'flex-end',
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  roleBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  userMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  metaText: {
    fontSize: 12,
    color: '#6B7280',
  },
  userActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    padding: 48,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  // Modal styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    width: '90%',
    maxWidth: 500,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  modalCloseButton: {
    fontSize: 24,
    color: '#6B7280',
    fontWeight: 'bold',
  },
  modalBody: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  roleSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  roleOption: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  roleOptionActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#EBF4FF',
  },
  roleOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  roleOptionTextActive: {
    color: '#3B82F6',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  createButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#3B82F6',
  },
  createButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  createButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
});
