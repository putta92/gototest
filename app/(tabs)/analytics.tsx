import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import RoleGuard from '@/components/RoleGuard';
import { FirestoreService } from '@/services/firestoreService';
import { ExamAttempt, Category, ContentAccess } from '@/types/firebase';
import { ChartBar as BarChart3, TrendingUp, Clock, Target, Award, BookOpen, Play, FileText, Calendar, CircleCheck as CheckCircle, Circle as XCircle, CirclePercent as Percent, ChartLine as LineChart, ChartPie as PieChart, Activity, Filter, Download, Share, RefreshCw, Trophy, Timer, Brain, Zap, Star, TrendingDown, Eye, CirclePlay as PlayCircle, FileCheck } from 'lucide-react-native';

const { width: screenWidth } = Dimensions.get('window');

interface ExamAnalytics {
  totalExams: number;
  passedExams: number;
  failedExams: number;
  averageScore: number;
  totalTimeSpent: number;
  bestScore: number;
  worstScore: number;
  improvementTrend: number;
  categoryPerformance: CategoryPerformance[];
  recentAttempts: ExamAttempt[];
  monthlyProgress: MonthlyProgress[];
}

interface CategoryPerformance {
  categoryId: string;
  categoryName: string;
  totalAttempts: number;
  averageScore: number;
  passRate: number;
  improvement: number;
  icon: string;
}

interface MonthlyProgress {
  month: string;
  examsTaken: number;
  averageScore: number;
  passRate: number;
  timeSpent: number;
}

interface ContentProgress {
  videosWatched: number;
  videosProgress: VideoProgress[];
  pdfsViewed: number;
  pdfsProgress: PDFProgress[];
  totalWatchTime: number;
  totalReadingTime: number;
}

interface VideoProgress {
  id: string;
  title: string;
  duration: number;
  watchedTime: number;
  completionPercentage: number;
  lastWatched: Date;
  categoryName: string;
}

interface PDFProgress {
  id: string;
  title: string;
  totalPages: number;
  pagesRead: number;
  completionPercentage: number;
  lastRead: Date;
  categoryName: string;
  timeSpent: number;
}

export default function AnalyticsScreen() {
  const { user } = useAuth();
  
  // Only students can access analytics
  if (user?.role !== 'student') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.accessDeniedContainer}>
          <BarChart3 size={48} color="#6B7280" />
          <Text style={styles.accessDeniedTitle}>Analytics Not Available</Text>
          <Text style={styles.accessDeniedText}>
            {user?.role === 'admin' || user?.role === 'superadmin' 
              ? 'Admin analytics are available in the dashboard'
              : user?.role === 'teacher'
              ? 'Teacher analytics are available in the dashboard'
              : 'Personal analytics are only available for students'
            }
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'exams' | 'content' | 'trends'>('overview');
  const [timeFilter, setTimeFilter] = useState<'week' | 'month' | '3months' | 'year'>('month');
  
  const [examAnalytics, setExamAnalytics] = useState<ExamAnalytics>({
    totalExams: 0,
    passedExams: 0,
    failedExams: 0,
    averageScore: 0,
    totalTimeSpent: 0,
    bestScore: 0,
    worstScore: 0,
    improvementTrend: 0,
    categoryPerformance: [],
    recentAttempts: [],
    monthlyProgress: []
  });

  const [contentProgress, setContentProgress] = useState<ContentProgress>({
    videosWatched: 0,
    videosProgress: [],
    pdfsViewed: 0,
    pdfsProgress: [],
    totalWatchTime: 0,
    totalReadingTime: 0
  });

  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (user) {
      loadAnalyticsData();
    }
  }, [user, timeFilter]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Load categories
      const categoriesData = await FirestoreService.getCategories();
      setCategories(categoriesData);
      
      // Load exam attempts
      const examAttempts = await FirestoreService.getUserExamAttempts(user!.id);
      
      // Calculate exam analytics
      const examAnalyticsData = calculateExamAnalytics(examAttempts, categoriesData);
      setExamAnalytics(examAnalyticsData);
      
      // Load content progress (mock data for now)
      const contentProgressData = await loadContentProgress();
      setContentProgress(contentProgressData);
      
    } catch (error) {
      console.error('Error loading analytics data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const calculateExamAnalytics = (attempts: ExamAttempt[], categories: Category[]): ExamAnalytics => {
    if (attempts.length === 0) {
      return {
        totalExams: 0,
        passedExams: 0,
        failedExams: 0,
        averageScore: 0,
        totalTimeSpent: 0,
        bestScore: 0,
        worstScore: 0,
        improvementTrend: 0,
        categoryPerformance: [],
        recentAttempts: [],
        monthlyProgress: []
      };
    }

    const totalExams = attempts.length;
    const passedExams = attempts.filter(a => a.passed).length;
    const failedExams = totalExams - passedExams;
    const averageScore = Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / totalExams);
    const totalTimeSpent = attempts.reduce((sum, a) => sum + (a.timeSpent || 0), 0);
    const bestScore = Math.max(...attempts.map(a => a.score));
    const worstScore = Math.min(...attempts.map(a => a.score));
    
    // Calculate improvement trend (last 5 vs previous 5)
    const sortedAttempts = attempts.sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());
    const recent5 = sortedAttempts.slice(0, 5);
    const previous5 = sortedAttempts.slice(5, 10);
    const recentAvg = recent5.reduce((sum, a) => sum + a.score, 0) / recent5.length;
    const previousAvg = previous5.length > 0 ? previous5.reduce((sum, a) => sum + a.score, 0) / previous5.length : recentAvg;
    const improvementTrend = recentAvg - previousAvg;

    // Calculate category performance (mock data)
    const categoryPerformance: CategoryPerformance[] = categories.map(cat => ({
      categoryId: cat.id,
      categoryName: cat.name,
      totalAttempts: Math.floor(Math.random() * 10) + 1,
      averageScore: Math.floor(Math.random() * 40) + 60,
      passRate: Math.floor(Math.random() * 30) + 70,
      improvement: Math.floor(Math.random() * 20) - 10,
      icon: cat.icon
    }));

    // Calculate monthly progress (mock data)
    const monthlyProgress: MonthlyProgress[] = [
      { month: 'Jan', examsTaken: 5, averageScore: 78, passRate: 80, timeSpent: 180 },
      { month: 'Feb', examsTaken: 8, averageScore: 82, passRate: 87, timeSpent: 240 },
      { month: 'Mar', examsTaken: 6, averageScore: 85, passRate: 83, timeSpent: 210 },
      { month: 'Apr', examsTaken: 10, averageScore: 88, passRate: 90, timeSpent: 300 },
      { month: 'May', examsTaken: 7, averageScore: 86, passRate: 85, timeSpent: 220 },
      { month: 'Jun', examsTaken: 9, averageScore: 89, passRate: 95, timeSpent: 280 }
    ];

    return {
      totalExams,
      passedExams,
      failedExams,
      averageScore,
      totalTimeSpent,
      bestScore,
      worstScore,
      improvementTrend,
      categoryPerformance,
      recentAttempts: sortedAttempts.slice(0, 5),
      monthlyProgress
    };
  };

  const loadContentProgress = async (): Promise<ContentProgress> => {
    // Mock content progress data
    const videosProgress: VideoProgress[] = [
      {
        id: '1',
        title: 'React Native Fundamentals',
        duration: 3600,
        watchedTime: 2700,
        completionPercentage: 75,
        lastWatched: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        categoryName: 'Programming'
      },
      {
        id: '2',
        title: 'JavaScript Advanced Concepts',
        duration: 5400,
        watchedTime: 5400,
        completionPercentage: 100,
        lastWatched: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        categoryName: 'Programming'
      },
      {
        id: '3',
        title: 'UI/UX Design Principles',
        duration: 4200,
        watchedTime: 1260,
        completionPercentage: 30,
        lastWatched: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        categoryName: 'Design'
      }
    ];

    const pdfsProgress: PDFProgress[] = [
      {
        id: '1',
        title: 'Modern Web Development Guide',
        totalPages: 120,
        pagesRead: 85,
        completionPercentage: 71,
        lastRead: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        categoryName: 'Web Development',
        timeSpent: 180
      },
      {
        id: '2',
        title: 'Data Structures and Algorithms',
        totalPages: 200,
        pagesRead: 200,
        completionPercentage: 100,
        lastRead: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        categoryName: 'Computer Science',
        timeSpent: 360
      }
    ];

    return {
      videosWatched: videosProgress.length,
      videosProgress,
      pdfsViewed: pdfsProgress.length,
      pdfsProgress,
      totalWatchTime: videosProgress.reduce((sum, v) => sum + v.watchedTime, 0),
      totalReadingTime: pdfsProgress.reduce((sum, p) => sum + p.timeSpent, 0)
    };
  };

  const onRefresh = () => {
    if (user) {
      setRefreshing(true);
      loadAnalyticsData();
    }
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getScoreColor = (score: number): string => {
    if (score >= 90) return '#10B981';
    if (score >= 80) return '#F59E0B';
    if (score >= 70) return '#EF4444';
    return '#6B7280';
  };

  const getImprovementColor = (improvement: number): string => {
    if (improvement > 0) return '#10B981';
    if (improvement < 0) return '#EF4444';
    return '#6B7280';
  };

  const renderProgressBar = (percentage: number, color: string = '#2563EB', height: number = 8) => (
    <View style={[styles.progressBarContainer, { height }]}>
      <View 
        style={[
          styles.progressBarFill, 
          { 
            width: `${Math.min(percentage, 100)}%`, 
            backgroundColor: color,
            height 
          }
        ]} 
      />
    </View>
  );

  const renderBarChart = (data: { label: string; value: number; color?: string }[], maxValue?: number) => {
    const max = maxValue || Math.max(...data.map(d => d.value));
    const chartWidth = screenWidth - 80;
    const barWidth = (chartWidth - (data.length - 1) * 8) / data.length;

    return (
      <View style={styles.barChart}>
        <View style={styles.barChartContainer}>
          {data.map((item, index) => (
            <View key={index} style={styles.barWrapper}>
              <View style={styles.barColumn}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: (item.value / max) * 120,
                      backgroundColor: item.color || '#2563EB',
                      width: barWidth
                    }
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>{item.label}</Text>
              <Text style={styles.barValue}>{item.value}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderOverviewTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Quick Stats */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#EBF2FF' }]}>
            <BookOpen size={24} color="#2563EB" />
          </View>
          <Text style={styles.statNumber}>{examAnalytics.totalExams}</Text>
          <Text style={styles.statLabel}>Total Exams</Text>
        </View>
        
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#F0FDF4' }]}>
            <Trophy size={24} color="#10B981" />
          </View>
          <Text style={styles.statNumber}>{examAnalytics.passedExams}</Text>
          <Text style={styles.statLabel}>Passed</Text>
        </View>
        
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#FEF3C7' }]}>
            <Target size={24} color="#F59E0B" />
          </View>
          <Text style={styles.statNumber}>{examAnalytics.averageScore}%</Text>
          <Text style={styles.statLabel}>Avg Score</Text>
        </View>
        
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#FEE2E2' }]}>
            <Clock size={24} color="#EF4444" />
          </View>
          <Text style={styles.statNumber}>{formatTime(examAnalytics.totalTimeSpent)}</Text>
          <Text style={styles.statLabel}>Study Time</Text>
        </View>
      </View>

      {/* Performance Overview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Performance Overview</Text>
        <View style={styles.performanceCard}>
          <View style={styles.performanceItem}>
            <View style={styles.performanceIndicator}>
              <Text style={styles.performanceNumber}>{examAnalytics.bestScore}%</Text>
              <Text style={styles.performanceLabel}>Best Score</Text>
            </View>
            <Award size={20} color="#10B981" />
          </View>
          
          <View style={styles.performanceItem}>
            <View style={styles.performanceIndicator}>
              <Text style={[styles.performanceNumber, { color: getImprovementColor(examAnalytics.improvementTrend) }]}>
                {examAnalytics.improvementTrend > 0 ? '+' : ''}{examAnalytics.improvementTrend.toFixed(1)}%
              </Text>
              <Text style={styles.performanceLabel}>Improvement</Text>
            </View>
            {examAnalytics.improvementTrend > 0 ? (
              <TrendingUp size={20} color="#10B981" />
            ) : (
              <TrendingDown size={20} color="#EF4444" />
            )}
          </View>
          
          <View style={styles.performanceItem}>
            <View style={styles.performanceIndicator}>
              <Text style={styles.performanceNumber}>
                {examAnalytics.totalExams > 0 ? Math.round((examAnalytics.passedExams / examAnalytics.totalExams) * 100) : 0}%
              </Text>
              <Text style={styles.performanceLabel}>Pass Rate</Text>
            </View>
            <Percent size={20} color="#2563EB" />
          </View>
        </View>
      </View>

      {/* Category Performance */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Category Performance</Text>
        <View style={styles.categoryPerformanceList}>
          {examAnalytics.categoryPerformance.slice(0, 5).map((category, index) => (
            <View key={category.categoryId} style={styles.categoryPerformanceItem}>
              <View style={styles.categoryInfo}>
                <View style={styles.categoryIconContainer}>
                  <Text style={styles.categoryIcon}>{category.icon}</Text>
                </View>
                <View style={styles.categoryDetails}>
                  <Text style={styles.categoryName}>{category.categoryName}</Text>
                  <Text style={styles.categoryAttempts}>{category.totalAttempts} attempts</Text>
                </View>
              </View>
              
              <View style={styles.categoryMetrics}>
                <View style={styles.categoryMetric}>
                  <Text style={[styles.categoryScore, { color: getScoreColor(category.averageScore) }]}>
                    {category.averageScore}%
                  </Text>
                  <View style={styles.categoryProgressContainer}>
                    {renderProgressBar(category.passRate, getScoreColor(category.averageScore), 4)}
                  </View>
                </View>
                <View style={styles.categoryImprovement}>
                  <Text style={[styles.improvementText, { color: getImprovementColor(category.improvement) }]}>
                    {category.improvement > 0 ? '+' : ''}{category.improvement}%
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Content Progress */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Content Progress</Text>
        <View style={styles.contentProgressGrid}>
          <View style={styles.contentProgressCard}>
            <View style={styles.contentProgressHeader}>
              <PlayCircle size={24} color="#DC2626" />
              <Text style={styles.contentProgressTitle}>Videos</Text>
            </View>
            <Text style={styles.contentProgressNumber}>{contentProgress.videosWatched}</Text>
            <Text style={styles.contentProgressLabel}>Watched</Text>
            <Text style={styles.contentProgressTime}>{formatTime(contentProgress.totalWatchTime)}</Text>
          </View>
          
          <View style={styles.contentProgressCard}>
            <View style={styles.contentProgressHeader}>
              <FileCheck size={24} color="#059669" />
              <Text style={styles.contentProgressTitle}>PDFs</Text>
            </View>
            <Text style={styles.contentProgressNumber}>{contentProgress.pdfsViewed}</Text>
            <Text style={styles.contentProgressLabel}>Read</Text>
            <Text style={styles.contentProgressTime}>{formatTime(contentProgress.totalReadingTime)}</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderExamsTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Exam Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Exam Statistics</Text>
        <View style={styles.examStatsContainer}>
          <View style={styles.examStatCard}>
            <CheckCircle size={32} color="#10B981" />
            <Text style={styles.examStatNumber}>{examAnalytics.passedExams}</Text>
            <Text style={styles.examStatLabel}>Passed</Text>
          </View>
          <View style={styles.examStatCard}>
            <XCircle size={32} color="#EF4444" />
            <Text style={styles.examStatNumber}>{examAnalytics.failedExams}</Text>
            <Text style={styles.examStatLabel}>Failed</Text>
          </View>
          <View style={styles.examStatCard}>
            <Star size={32} color="#F59E0B" />
            <Text style={styles.examStatNumber}>{examAnalytics.bestScore}%</Text>
            <Text style={styles.examStatLabel}>Best Score</Text>
          </View>
        </View>
      </View>

      {/* Monthly Progress Chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Monthly Progress</Text>
        <View style={styles.chartContainer}>
          {renderBarChart(
            examAnalytics.monthlyProgress.map(month => ({
              label: month.month,
              value: month.averageScore,
              color: getScoreColor(month.averageScore)
            })),
            100
          )}
        </View>
      </View>

      {/* Recent Attempts */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Attempts</Text>
        <View style={styles.recentAttemptsList}>
          {examAnalytics.recentAttempts.map((attempt, index) => (
            <View key={attempt.id} style={styles.attemptCard}>
              <View style={styles.attemptInfo}>
                <View style={styles.attemptHeader}>
                  <Text style={styles.attemptTitle}>Exam Attempt #{examAnalytics.recentAttempts.length - index}</Text>
                  <View style={[styles.attemptStatus, { backgroundColor: attempt.passed ? '#10B981' : '#EF4444' }]}>
                    <Text style={styles.attemptStatusText}>
                      {attempt.passed ? 'PASSED' : 'FAILED'}
                    </Text>
                  </View>
                </View>
                <View style={styles.attemptDetails}>
                  <View style={styles.attemptDetail}>
                    <Target size={16} color="#6B7280" />
                    <Text style={styles.attemptDetailText}>Score: {attempt.score}%</Text>
                  </View>
                  <View style={styles.attemptDetail}>
                    <Clock size={16} color="#6B7280" />
                    <Text style={styles.attemptDetailText}>Time: {formatTime(attempt.timeSpent || 0)}</Text>
                  </View>
                  <View style={styles.attemptDetail}>
                    <Calendar size={16} color="#6B7280" />
                    <Text style={styles.attemptDetailText}>
                      {attempt.completedAt.toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={styles.attemptProgress}>
                {renderProgressBar(attempt.score, getScoreColor(attempt.score))}
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderContentTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Video Progress */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <PlayCircle size={24} color="#DC2626" />
          <Text style={styles.sectionTitle}>Video Progress</Text>
        </View>
        <View style={styles.contentList}>
          {contentProgress.videosProgress.map((video) => (
            <View key={video.id} style={styles.contentItem}>
              <View style={styles.contentItemHeader}>
                <View style={styles.contentItemInfo}>
                  <Text style={styles.contentItemTitle}>{video.title}</Text>
                  <Text style={styles.contentItemCategory}>{video.categoryName}</Text>
                </View>
                <View style={styles.contentItemProgress}>
                  <Text style={styles.contentItemPercentage}>{video.completionPercentage}%</Text>
                </View>
              </View>
              
              <View style={styles.contentItemDetails}>
                <View style={styles.contentItemMeta}>
                  <View style={styles.contentItemMetaItem}>
                    <Clock size={14} color="#6B7280" />
                    <Text style={styles.contentItemMetaText}>
                      {formatTime(video.watchedTime)} / {formatTime(video.duration)}
                    </Text>
                  </View>
                  <View style={styles.contentItemMetaItem}>
                    <Eye size={14} color="#6B7280" />
                    <Text style={styles.contentItemMetaText}>
                      Last watched: {video.lastWatched.toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.contentItemProgressContainer}>
                  {renderProgressBar(video.completionPercentage, '#DC2626')}
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* PDF Progress */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <FileText size={24} color="#059669" />
          <Text style={styles.sectionTitle}>PDF Progress</Text>
        </View>
        <View style={styles.contentList}>
          {contentProgress.pdfsProgress.map((pdf) => (
            <View key={pdf.id} style={styles.contentItem}>
              <View style={styles.contentItemHeader}>
                <View style={styles.contentItemInfo}>
                  <Text style={styles.contentItemTitle}>{pdf.title}</Text>
                  <Text style={styles.contentItemCategory}>{pdf.categoryName}</Text>
                </View>
                <View style={styles.contentItemProgress}>
                  <Text style={styles.contentItemPercentage}>{pdf.completionPercentage}%</Text>
                </View>
              </View>
              
              <View style={styles.contentItemDetails}>
                <View style={styles.contentItemMeta}>
                  <View style={styles.contentItemMetaItem}>
                    <BookOpen size={14} color="#6B7280" />
                    <Text style={styles.contentItemMetaText}>
                      {pdf.pagesRead} / {pdf.totalPages} pages
                    </Text>
                  </View>
                  <View style={styles.contentItemMetaItem}>
                    <Timer size={14} color="#6B7280" />
                    <Text style={styles.contentItemMetaText}>
                      {formatTime(pdf.timeSpent)} reading time
                    </Text>
                  </View>
                </View>
                
                <View style={styles.contentItemProgressContainer}>
                  {renderProgressBar(pdf.completionPercentage, '#059669')}
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderTrendsTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Time Filter */}
      <View style={styles.section}>
        <View style={styles.timeFilterContainer}>
          {['week', 'month', '3months', 'year'].map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.timeFilterButton,
                timeFilter === filter && styles.timeFilterButtonActive
              ]}
              onPress={() => setTimeFilter(filter as any)}
            >
              <Text style={[
                styles.timeFilterButtonText,
                timeFilter === filter && styles.timeFilterButtonTextActive
              ]}>
                {filter === '3months' ? '3 Months' : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Performance Trends */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Performance Trends</Text>
        <View style={styles.trendsContainer}>
          <View style={styles.trendCard}>
            <View style={styles.trendHeader}>
              <TrendingUp size={24} color="#10B981" />
              <Text style={styles.trendTitle}>Score Improvement</Text>
            </View>
            <Text style={styles.trendValue}>+{examAnalytics.improvementTrend.toFixed(1)}%</Text>
            <Text style={styles.trendDescription}>vs last period</Text>
          </View>
          
          <View style={styles.trendCard}>
            <View style={styles.trendHeader}>
              <Activity size={24} color="#2563EB" />
              <Text style={styles.trendTitle}>Study Streak</Text>
            </View>
            <Text style={styles.trendValue}>7 days</Text>
            <Text style={styles.trendDescription}>current streak</Text>
          </View>
          
          <View style={styles.trendCard}>
            <View style={styles.trendHeader}>
              <Zap size={24} color="#F59E0B" />
              <Text style={styles.trendTitle}>Efficiency</Text>
            </View>
            <Text style={styles.trendValue}>85%</Text>
            <Text style={styles.trendDescription}>time optimization</Text>
          </View>
        </View>
      </View>

      {/* Monthly Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Monthly Breakdown</Text>
        <View style={styles.monthlyBreakdown}>
          {examAnalytics.monthlyProgress.map((month, index) => (
            <View key={month.month} style={styles.monthlyItem}>
              <View style={styles.monthlyHeader}>
                <Text style={styles.monthlyMonth}>{month.month}</Text>
                <View style={styles.monthlyStats}>
                  <Text style={styles.monthlyExams}>{month.examsTaken} exams</Text>
                  <Text style={[styles.monthlyScore, { color: getScoreColor(month.averageScore) }]}>
                    {month.averageScore}%
                  </Text>
                </View>
              </View>
              <View style={styles.monthlyProgress}>
                {renderProgressBar(month.averageScore, getScoreColor(month.averageScore))}
              </View>
              <View style={styles.monthlyMeta}>
                <View style={styles.monthlyMetaItem}>
                  <Clock size={12} color="#6B7280" />
                  <Text style={styles.monthlyMetaText}>{formatTime(month.timeSpent)}</Text>
                </View>
                <View style={styles.monthlyMetaItem}>
                  <Target size={12} color="#6B7280" />
                  <Text style={styles.monthlyMetaText}>{month.passRate}% pass rate</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  return (
    <RoleGuard allowedRoles={['student']}>
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.title}>My Reports</Text>
            <Text style={styles.subtitle}>Track your learning progress and performance</Text>
          </View>
          <TouchableOpacity style={styles.refreshButton} onPress={() => loadAnalyticsData()}>
            <RefreshCw size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabNavigation}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'overview' && styles.tabButtonActive]}
            onPress={() => setActiveTab('overview')}
          >
            <BarChart3 size={20} color={activeTab === 'overview' ? '#FFFFFF' : '#6B7280'} />
            <Text style={[styles.tabButtonText, activeTab === 'overview' && styles.tabButtonTextActive]}>
              Overview
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'exams' && styles.tabButtonActive]}
            onPress={() => setActiveTab('exams')}
          >
            <BookOpen size={20} color={activeTab === 'exams' ? '#FFFFFF' : '#6B7280'} />
            <Text style={[styles.tabButtonText, activeTab === 'exams' && styles.tabButtonTextActive]}>
              Exams
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'content' && styles.tabButtonActive]}
            onPress={() => setActiveTab('content')}
          >
            <Play size={20} color={activeTab === 'content' ? '#FFFFFF' : '#6B7280'} />
            <Text style={[styles.tabButtonText, activeTab === 'content' && styles.tabButtonTextActive]}>
              Content
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'trends' && styles.tabButtonActive]}
            onPress={() => setActiveTab('trends')}
          >
            <TrendingUp size={20} color={activeTab === 'trends' ? '#FFFFFF' : '#6B7280'} />
            <Text style={[styles.tabButtonText, activeTab === 'trends' && styles.tabButtonTextActive]}>
              Trends
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        <View style={styles.tabContainer}>
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'exams' && renderExamsTab()}
          {activeTab === 'content' && renderContentTab()}
          {activeTab === 'trends' && renderTrendsTab()}
        </View>
      </SafeAreaView>
    </RoleGuard>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerContent: {
    flex: 1,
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
  refreshButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
    marginHorizontal: 4,
  },
  tabButtonActive: {
    backgroundColor: '#2563EB',
  },
  tabButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#6B7280',
  },
  tabButtonTextActive: {
    color: '#FFFFFF',
  },
  tabContainer: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    width: (screenWidth - 60) / 2,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
    textAlign: 'center',
  },
  performanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  performanceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  performanceIndicator: {
    flex: 1,
  },
  performanceNumber: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  performanceLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
  },
  categoryPerformanceList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryPerformanceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryIcon: {
    fontSize: 20,
  },
  categoryDetails: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  categoryAttempts: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  categoryMetrics: {
    alignItems: 'flex-end',
  },
  categoryMetric: {
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  categoryScore: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    marginBottom: 4,
  },
  categoryProgressContainer: {
    width: 60,
  },
  categoryImprovement: {
    alignItems: 'flex-end',
  },
  improvementText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
  contentProgressGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  contentProgressCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  contentProgressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  contentProgressTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
  },
  contentProgressNumber: {
    fontSize: 32,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  contentProgressLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
    marginBottom: 8,
  },
  contentProgressTime: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
  },
  examStatsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  examStatCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  examStatNumber: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginTop: 12,
    marginBottom: 4,
  },
  examStatLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
    textAlign: 'center',
  },
  chartContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  barChart: {
    alignItems: 'center',
  },
  barChartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    height: 160,
  },
  barWrapper: {
    alignItems: 'center',
  },
  barColumn: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 120,
  },
  bar: {
    borderRadius: 4,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
    marginTop: 8,
  },
  barValue: {
    fontSize: 10,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    marginTop: 4,
  },
  recentAttemptsList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  attemptCard: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  attemptInfo: {
    marginBottom: 12,
  },
  attemptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  attemptTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
  },
  attemptStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  attemptStatusText: {
    fontSize: 12,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  attemptDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  attemptDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  attemptDetailText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  attemptProgress: {
    marginTop: 8,
  },
  progressBarContainer: {
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    borderRadius: 4,
  },
  contentList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  contentItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  contentItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  contentItemInfo: {
    flex: 1,
  },
  contentItemTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  contentItemCategory: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
  },
  contentItemProgress: {
    alignItems: 'flex-end',
  },
  contentItemPercentage: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: '#2563EB',
  },
  contentItemDetails: {
    gap: 8,
  },
  contentItemMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  contentItemMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  contentItemMetaText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  contentItemProgressContainer: {
    marginTop: 8,
  },
  timeFilterContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 4,
    gap: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  timeFilterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  timeFilterButtonActive: {
    backgroundColor: '#2563EB',
  },
  timeFilterButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#6B7280',
  },
  timeFilterButtonTextActive: {
    color: '#FFFFFF',
  },
  trendsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  trendCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  trendTitle: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
  },
  trendValue: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  trendDescription: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  monthlyBreakdown: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  monthlyItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  monthlyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  monthlyMonth: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#1F2937',
  },
  monthlyStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  monthlyExams: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  monthlyScore: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
  },
  monthlyProgress: {
    marginVertical: 8,
  },
  monthlyMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  monthlyMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  monthlyMetaText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  accessDeniedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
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
  },
});