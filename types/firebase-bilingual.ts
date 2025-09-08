// Bilingual Firebase Type Definitions
// This file contains the updated interfaces with bilingual support

export interface BilingualText {
  english: string;
  tamil: string;
}

export interface BilingualContent {
  language: 'english' | 'tamil' | 'both';
  title: BilingualText;
  description: BilingualText;
}

// Updated Exam interface with bilingual support
export interface Exam {
  id: string;
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: BilingualText;
  description: BilingualText;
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

// Updated MockTest interface with bilingual support
export interface MockTest {
  id: string;
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: BilingualText;
  description: BilingualText;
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

// Updated Video interface with bilingual support
export interface Video {
  id: string;
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: BilingualText;
  description: BilingualText;
  // Backward compatibility - keep existing fields with different names
  legacyTitle?: string; // Fallback for existing content
  legacyDescription?: string; // Fallback for existing content
  categoryId: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number; // in seconds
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
}

// Updated PDF interface with bilingual support
export interface PDF {
  id: string;
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: BilingualText;
  description: BilingualText;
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

// Updated Notes interface with bilingual support
export interface Notes {
  id: string;
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: BilingualText;
  description: BilingualText;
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

// Updated NotesBundle interface with bilingual support
export interface NotesBundle {
  id: string;
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: BilingualText;
  description: BilingualText;
  // Backward compatibility - keep existing fields with different names
  legacyTitle?: string; // Fallback for existing content
  legacyDescription?: string; // Fallback for existing content
  categoryId: string;
  thumbnailUrl?: string;
  notes: Array<{
    notesId: string;
    // Bilingual support for individual notes
    title: BilingualText;
    description?: BilingualText;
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

// Updated CreateNotesBundleData interface with bilingual support
export interface CreateNotesBundleData {
  // Bilingual support
  language: 'english' | 'tamil' | 'both';
  title: BilingualText;
  description: BilingualText;
  // Backward compatibility - keep existing fields with different names
  legacyTitle?: string; // Fallback for existing content
  legacyDescription?: string; // Fallback for existing content
  categoryId: string;
  thumbnailUrl?: string;
  notes: Array<{
    notesId: string;
    // Bilingual support for individual notes
    title: BilingualText;
    description?: BilingualText;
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

// Updated UpdateNotesBundleData interface with bilingual support
export interface UpdateNotesBundleData {
  // Bilingual support
  language?: 'english' | 'tamil' | 'both';
  title?: BilingualText;
  description?: BilingualText;
  // Backward compatibility - keep existing fields with different names
  legacyTitle?: string; // Fallback for existing content
  legacyDescription?: string; // Fallback for existing content
  categoryId?: string;
  thumbnailUrl?: string;
  notes?: Array<{
    notesId: string;
    // Bilingual support for individual notes
    title: BilingualText;
    description?: BilingualText;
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

// Re-export other interfaces that don't need changes
export interface Question {
  id: string;
  text: string;
  image?: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  points: number;
}

export interface PaymentConfig {
  enabled: boolean;
  paymentLinks: Array<{
    platform: string;
    url: string;
    isActive: boolean;
  }>;
  currency: string;
  price: number;
}

// Add other interfaces as needed...



