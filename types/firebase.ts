export interface User {
  id: string;
  email: string;
  displayName: string;
  mobileNumber?: string; // Optional mobile number
  role: 'superadmin' | 'admin' | 'teacher' | 'student';
  createdAt: Date;
  lastLoginAt?: Date;
  subscription: 'free' | 'premium';
  isActive: boolean;
  isBanned?: boolean;
  banReason?: string;
  bannedAt?: Date;
  bannedBy?: string;
  permissions: string[];
  createdBy?: string;
  deactivatedAt?: Date;
  deactivatedBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Question {
  id: string;
  text: string;
  image?: string; // URL to question image
  options: string[];
  correctAnswer: number;
  explanation: string;
  points: number;
}

export interface Exam {
  id: string;
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: {
    english: string;
    tamil: string;
  };
  description: {
    english: string;
    tamil: string;
  };
  // Backward compatibility - keep existing fields with different names
  legacyTitle?: string; // Fallback for existing content
  legacyDescription?: string; // Fallback for existing content
  categoryId: string;
  thumbnail?: string;
  questions: Question[];
  duration: number; // in minutes
  passingScore: number; // percentage
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isPremium: boolean;
  allowPauseResume: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  isPaid?: boolean;
  price?: number;
  hasCountdown?: boolean;
  countdownHours?: number;
  expiryDate?: Date | null;
  paymentConfig?: PaymentConfig;
  isActive?: boolean;
}

export interface MockTest {
  id: string;
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: {
    english: string;
    tamil: string;
  };
  description: {
    english: string;
    tamil: string;
  };
  // Backward compatibility - keep existing fields with different names
  legacyTitle?: string; // Fallback for existing content
  legacyDescription?: string; // Fallback for existing content
  categoryId: string;
  thumbnail?: string;
  questions: Question[];
  duration: number; // in minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isPremium: boolean;
  showInstantAnswers: boolean; // Key feature for mock tests
  allowReview: boolean; // Allow students to review answers after completion
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  isPaid?: boolean;
  price?: number;
  hasCountdown?: boolean;
  countdownHours?: number;
  expiryDate?: Date | null;
  paymentConfig?: PaymentConfig;
  isActive?: boolean;
  tags?: string[]; // For better categorization
  estimatedTime?: number; // Estimated time in minutes
  totalQuestions: number;
}

export interface Video {
  id: string;
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: {
    english: string;
    tamil: string;
  };
  description: {
    english: string;
    tamil: string;
  };
  // Backward compatibility - keep existing fields with different names
  legacyTitle?: string; // Fallback for existing content
  legacyDescription?: string; // Fallback for existing content
  categoryId: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number; // in seconds
  difficulty?: 'beginner' | 'intermediate' | 'advanced'; // Added for admin panel
  isPremium: boolean;
  isActive?: boolean; // Added for admin panel
  createdAt: Date;
  updatedAt?: Date; // Added for admin panel
  createdBy: string;
  isPaid?: boolean;
  price?: number;
  hasCountdown?: boolean;
  countdownHours?: number;
  expiryDate?: Date | null;
  tags: string[];
  paymentConfig?: PaymentConfig;
}

export interface PDF {
  id: string;
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: {
    english: string;
    tamil: string;
  };
  description: {
    english: string;
    tamil: string;
  };
  // Backward compatibility - keep existing fields with different names
  legacyTitle?: string; // Fallback for existing content
  legacyDescription?: string; // Fallback for existing content
  categoryId: string;
  fileUrl: string;
  thumbnailUrl: string;
  pageCount: number;
  isPremium: boolean;
  createdAt: Date;
  createdBy: string;
  isPaid?: boolean;
  price?: number;
  hasCountdown?: boolean;
  countdownHours?: number;
  expiryDate?: Date | null;
  tags: string[];
  paymentConfig?: PaymentConfig;
  updatedAt?: Date;
  isActive?: boolean;
  htmlContent?: string; // HTML content converted from PDF
  readingProgress?: {
    [userId: string]: {
      currentPage: number;
      totalPages: number;
      lastReadAt: Date;
      bookmarks: number[];
      notes: Array<{
        id: string;
        page: number;
        text: string;
        note: string;
        createdAt: Date;
      }>;
    };
  };
}

export interface Notes {
  id: string;
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: {
    english: string;
    tamil: string;
  };
  description: {
    english: string;
    tamil: string;
  };
  // Backward compatibility - keep existing fields with different names
  legacyTitle?: string; // Fallback for existing content
  legacyDescription?: string; // Fallback for existing content
  categoryId: string;
  thumbnailUrl: string;
  images: Array<{
    fileName: string;
    downloadURL: string;
    order: number;
  }>;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isPremium: boolean;
  createdAt: Date;
  createdBy: string;
  isPaid?: boolean;
  price?: number;
  hasCountdown?: boolean;
  countdownHours?: number;
  expiryDate?: Date | null;
  tags: string[];
  paymentConfig?: PaymentConfig;
  updatedAt?: Date;
  isActive?: boolean;
  readingProgress?: {
    [userId: string]: {
      lastReadAt: Date;
      bookmarks: string[];
      notes: Array<{
        id: string;
        section: string;
        text: string;
        note: string;
        createdAt: Date;
      }>;
    };
  };
}

export interface NotesBundle {
  id: string;
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: {
    english: string;
    tamil: string;
  };
  description: {
    english: string;
    tamil: string;
  };
  // Backward compatibility - keep existing fields with different names
  legacyTitle?: string; // Fallback for existing content
  legacyDescription?: string; // Fallback for existing content
  categoryId: string;
  thumbnailUrl?: string;
  notes: Array<{
    notesId: string;
    // Bilingual support for individual notes
    title: {
      english: string;
      tamil: string;
    };
    description?: {
      english: string;
      tamil: string;
    };
    // Backward compatibility
    legacyTitle?: string; // Fallback for existing content
    legacyDescription?: string; // Fallback for existing content
    isPaid: boolean;
    price?: number;
    sortOrder: number;
    notesData?: Notes; // Optional: full notes data if needed
  }>;
  totalNotes: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isPremium: boolean;
  isPaid: boolean;
  price?: number;
  bundlePrice?: number; // Total price for the entire bundle
  hasCountdown?: boolean;
  countdownHours?: number;
  expiryDate?: Date | null;
  tags: string[];
  paymentConfig?: PaymentConfig;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy?: string;
}

export interface CreateNotesBundleData {
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: {
    english: string;
    tamil: string;
  };
  description: {
    english: string;
    tamil: string;
  };
  // Backward compatibility - keep existing fields with different names
  legacyTitle?: string; // Fallback for existing content
  legacyDescription?: string; // Fallback for existing content
  categoryId: string;
  thumbnailUrl?: string;
  notes: Array<{
    notesId: string;
    // Bilingual support for individual notes
    title: {
      english: string;
      tamil: string;
    };
    description?: {
      english: string;
      tamil: string;
    };
    // Backward compatibility
    legacyTitle?: string; // Fallback for existing content
    legacyDescription?: string; // Fallback for existing content
    isPaid: boolean;
    price?: number;
    sortOrder: number;
    notesData?: Notes;
  }>;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isPremium: boolean;
  isPaid: boolean;
  bundlePrice: number;
  tags: string[];
  isActive: boolean;
}

export interface UpdateNotesBundleData {
  // Bilingual support
  language?: 'english' | 'tamil' | 'both';
  title?: {
    english: string;
    tamil: string;
  };
  description?: {
    english: string;
    tamil: string;
  };
  // Backward compatibility - keep existing fields with different names
  legacyTitle?: string; // Fallback for existing content
  legacyDescription?: string; // Fallback for existing content
  categoryId?: string;
  thumbnailUrl?: string;
  notes?: Array<{
    notesId: string;
    // Bilingual support for individual notes
    title: {
      english: string;
      tamil: string;
    };
    description?: {
      english: string;
      tamil: string;
    };
    // Backward compatibility
    legacyTitle?: string; // Fallback for existing content
    legacyDescription?: string; // Fallback for existing content
    isPaid: boolean;
    price?: number;
    sortOrder: number;
    notesData?: Notes;
  }>;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  isPremium?: boolean;
  isPaid?: boolean;
  bundlePrice?: number;
  tags?: string[];
  isActive?: boolean;
}


export interface PaymentConfig {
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

export interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt: string; // Changed from summary to excerpt to match usage
  isPinned: boolean;
  isPublished: boolean;
  isFeatured?: boolean; // Added for admin panel
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  createdBy: string;
  author: string; // Changed from authorName to author to match usage
  readTime: number; // estimated reading time in minutes
  tags: string[];
  views: number;
  likes?: number; // Added for admin panel
  comments?: number; // Added for admin panel
  category?: string; // Added for admin panel
  categoryId?: string; // Added for admin panel
  notificationSent: boolean;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  userId: string;
  answers: { [questionId: string]: number };
  score: number;
  passed: boolean;
  completedAt: Date;
  timeSpent: number; // in seconds
}

export interface MockTestAttempt {
  id: string;
  mockTestId: string;
  userId: string;
  answers: { [questionId: string]: number };
  score: number;
  correctAnswers: number;
  wrongAnswers: number;
  unattempted: number;
  completedAt: Date;
  timeSpent: number; // in seconds
  questionWiseStats: {
    [questionId: string]: {
      isCorrect: boolean;
      selectedAnswer: number;
      correctAnswer: number;
      timeSpent: number;
      explanation?: string;
    };
  };
}

export interface ExamQuestionAnalytics {
  questionId: string;
  questionText: string;
  totalAttempts: number;
  correctAttempts: number;
  averageTimeSpent: number;
  commonWrongAnswers: { [optionIndex: number]: number };
  difficultyLevel: number; // 1-5 scale based on success rate
}

export interface LearningPath {
  id: string;
  studentId: string;
  recommendedContent: string[];
  completedContent: string[];
  weakAreas: string[];
  strengths: string[];
  nextSuggestions: string[];
  lastUpdated: Date;
}

export interface StudentAnalytics {
  studentId: string;
  totalStudyTime: number;
  averageSessionLength: number;
  streakDays: number;
  preferredStudyTimes: number[]; // hours of day
  categoryPreferences: { [categoryId: string]: number };
  improvementRate: number;
  lastActive: Date;
}

export interface ContentAccess {
  id: string;
  userId: string;
  contentId: string;
  contentType: 'exam' | 'video' | 'pdf' | 'blog' | 'mocktest' | 'bundle';
  accessedAt: Date;
  timeSpent?: number;
  completionPercentage?: number;
  sessionData?: {
    startTime: Date;
    endTime: Date;
    pausedTime: number;
    interactions: number;
  };
}

export interface Bookmark {
  id: string;
  userId: string;
  contentId: string;
  contentType: 'exam' | 'video' | 'pdf' | 'blog' | 'mocktest' | 'bundle';
  createdAt: Date;
}

export interface ContentAssignment {
  id: string;
  contentId: string;
  contentType: 'exam' | 'video' | 'pdf' | 'mocktest' | 'bundle';
  contentTitle: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  assignedBy: string;
  assignedAt: Date;
  expiryDate: Date;
  isActive: boolean;
  accessCount?: number;
  lastAccessedAt?: Date;
  revokedAt?: Date;
  createdAt?: Date;
}

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  data?: { [key: string]: string };
  targetAudience: 'all' | 'students' | 'teachers' | 'admins';
  sentAt: Date;
  sentBy: string;
  totalRecipients: number;
  successCount: number;
  failureCount: number;
  relatedContentId?: string;
  relatedContentType?: 'blog' | 'exam' | 'video' | 'pdf' | 'bundle';
}

export interface UserNotificationToken {
  id: string;
  userId: string;
  token: string;
  platform: 'web' | 'ios' | 'android';
  isActive: boolean;
  createdAt: Date;
  lastUsed: Date;
}

export interface HeroBanner {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  linkUrl?: string;
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  buttonText?: string;
  backgroundColor?: string;
  textColor?: string;
}

// Position System Interfaces
export interface ArrangedItemGroup {
  id: string;
  materialId: string; // Reference to parent material
  title: string; // Title for the sub-item group
  leftItemId?: string; // ID of the left item
  rightItemId?: string; // ID of the right item
  sortOrder: number; // Order of this group within the material
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface UserProgress {
  id: string;
  userId: string;
  materialId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  startedAt?: Date;
  completedAt?: Date;
  progressPercentage: number; // 0-100
  timeSpent: number; // in seconds
  lastAccessedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}