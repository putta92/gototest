import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { AnalyticsService, AnalyticsData, ChartData } from '../../services/analyticsService';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  BookOpen,
  Video,
  FileText,
  DollarSign,
  Eye,
  Clock,
  Target,
  Calendar,
  Download,
} from 'lucide-react-native';

export default function AdminAnalytics() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalUsers: 0,
    totalExams: 0,
    totalVideos: 0,
    totalNotes: 0,
    totalMockTests: 0,
    totalBlogPosts: 0,
    totalRevenue: 0,
    totalViews: 0,
    totalAttempts: 0,
    averageScore: 0,
    userGrowth: 0,
    revenueGrowth: 0,
    viewGrowth: 0,
    attemptGrowth: 0,
    activeUsers: 0,
    premiumUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const analyticsData = await AnalyticsService.getAnalytics(selectedPeriod);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Error loading analytics:', error);
      showToast('Failed to load analytics data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  useEffect(() => {
    loadAnalytics();
  }, [selectedPeriod]);

  const StatCard = ({ 
    title, 
    value, 
    icon: Icon, 
    color, 
    growth,
    subtitle 
  }: {
    title: string;
    value: string | number;
    icon: any;
    color: string;
    growth?: number;
    subtitle?: string;
  }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statHeader}>
        <Icon size={24} color={color} />
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
      {growth !== undefined && (
        <View style={styles.growthContainer}>
          {growth >= 0 ? (
            <TrendingUp size={16} color="#10B981" />
          ) : (
            <TrendingDown size={16} color="#EF4444" />
          )}
          <Text style={[
            styles.growthText,
            { color: growth >= 0 ? '#10B981' : '#EF4444' }
          ]}>
            {growth >= 0 ? '+' : ''}{growth.toFixed(1)}%
          </Text>
        </View>
      )}
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </View>
  );

  const ChartCard = ({ title, data }: { title: string; data: ChartData[] }) => (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>{title}</Text>
      <View style={styles.chartContainer}>
        {data.map((item, index) => (
          <View key={index} style={styles.chartItem}>
            <View style={styles.chartBarContainer}>
              <View 
                style={[
                  styles.chartBar, 
                  { 
                    backgroundColor: item.color,
                    height: (item.value / Math.max(...data.map(d => d.value))) * 100
                  }
                ]} 
              />
            </View>
            <Text style={styles.chartLabel}>{item.label}</Text>
            <Text style={styles.chartValue}>{item.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const contentData: ChartData[] = [
    { label: 'Exams', value: analytics.totalExams, color: '#3B82F6' },
    { label: 'Videos', value: analytics.totalVideos, color: '#EF4444' },
    { label: 'Notes', value: analytics.totalNotes, color: '#10B981' },
  ];

  const performanceData: ChartData[] = [
    { label: 'Views', value: Math.floor(analytics.totalViews / 100), color: '#8B5CF6' },
    { label: 'Attempts', value: analytics.totalAttempts, color: '#F59E0B' },
    { label: 'Avg Score', value: Math.floor(analytics.averageScore), color: '#06B6D4' },
  ];

  const handleExportData = () => {
    showToast('Export functionality coming soon', 'info');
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
            <Text style={styles.title}>Analytics Dashboard</Text>
            <Text style={styles.subtitle}>Platform performance and insights</Text>
          </View>
          <TouchableOpacity
            style={styles.exportButton}
            onPress={handleExportData}
          >
            <Download size={20} color="#3B82F6" />
            <Text style={styles.exportButtonText}>Export</Text>
          </TouchableOpacity>
        </View>

        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {[
            { key: '7d', label: '7 Days' },
            { key: '30d', label: '30 Days' },
            { key: '90d', label: '90 Days' },
            { key: '1y', label: '1 Year' },
          ].map((period) => (
            <TouchableOpacity
              key={period.key}
              style={[
                styles.periodButton,
                selectedPeriod === period.key && styles.periodButtonActive
              ]}
              onPress={() => setSelectedPeriod(period.key as any)}
            >
              <Text style={[
                styles.periodButtonText,
                selectedPeriod === period.key && styles.periodButtonTextActive
              ]}>
                {period.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Key Metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Metrics</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Users"
              value={analytics.totalUsers.toLocaleString()}
              icon={Users}
              color="#3B82F6"
              growth={analytics.userGrowth}
              subtitle="Active users"
            />
            <StatCard
              title="Total Revenue"
              value={formatCurrency(analytics.totalRevenue)}
              icon={DollarSign}
              color="#10B981"
              growth={analytics.revenueGrowth}
              subtitle="This period"
            />
            <StatCard
              title="Total Views"
              value={analytics.totalViews.toLocaleString()}
              icon={Eye}
              color="#8B5CF6"
              growth={analytics.viewGrowth}
              subtitle="Content views"
            />
            <StatCard
              title="Total Attempts"
              value={analytics.totalAttempts.toLocaleString()}
              icon={Target}
              color="#F59E0B"
              growth={analytics.attemptGrowth}
              subtitle="Exam attempts"
            />
          </View>
        </View>

        {/* Content Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Content Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Exams"
              value={analytics.totalExams}
              icon={BookOpen}
              color="#3B82F6"
              subtitle="Available exams"
            />
            <StatCard
              title="Videos"
              value={analytics.totalVideos}
              icon={Video}
              color="#EF4444"
              subtitle="Video content"
            />
            <StatCard
              title="Notes"
              value={analytics.totalNotes}
              icon={FileText}
              color="#10B981"
              subtitle="Study notes"
            />
            <StatCard
              title="Avg Score"
              value={`${analytics.averageScore.toFixed(1)}%`}
              icon={BarChart3}
              color="#06B6D4"
              subtitle="Exam performance"
            />
          </View>
        </View>

        {/* Charts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Content Distribution</Text>
          <ChartCard title="Content Types" data={contentData} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance Metrics</Text>
          <ChartCard title="Engagement" data={performanceData} />
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.activityList}>
            <View style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <Users size={16} color="#3B82F6" />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>New user registered</Text>
                <Text style={styles.activityTime}>2 minutes ago</Text>
              </View>
            </View>
            <View style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <BookOpen size={16} color="#10B981" />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>New exam completed</Text>
                <Text style={styles.activityTime}>15 minutes ago</Text>
              </View>
            </View>
            <View style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <Video size={16} color="#F59E0B" />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>Video uploaded</Text>
                <Text style={styles.activityTime}>1 hour ago</Text>
              </View>
            </View>
            <View style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <DollarSign size={16} color="#10B981" />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>Payment received</Text>
                <Text style={styles.activityTime}>2 hours ago</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.actionButton}>
              <Users size={24} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>User Management</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <BookOpen size={24} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Content Review</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <BarChart3 size={24} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Detailed Reports</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Calendar size={24} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Schedule Reports</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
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
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  exportButtonText: {
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  periodSelector: {
    flexDirection: 'row',
    padding: 24,
    gap: 8,
  },
  periodButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  periodButtonActive: {
    backgroundColor: '#3B82F6',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  periodButtonTextActive: {
    color: '#FFFFFF',
  },
  section: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    minWidth: 200,
    flex: 1,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginLeft: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  growthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  growthText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  statSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 120,
  },
  chartItem: {
    alignItems: 'center',
    flex: 1,
  },
  chartBarContainer: {
    height: 80,
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  chartBar: {
    width: 30,
    borderRadius: 4,
    minHeight: 4,
  },
  chartLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 4,
  },
  chartValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  activityList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 12,
    color: '#6B7280',
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 150,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});