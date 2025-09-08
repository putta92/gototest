// Bilingual Migration Utilities
// This file provides utilities to migrate existing content to bilingual format

import { 
  Language, 
  LanguageSupport, 
  BilingualText, 
  BilingualContent 
} from '@/types/bilingual';

// Migration utility for existing content
export interface LegacyContent {
  title?: string;
  description?: string;
  [key: string]: any;
}

export interface MigratedContent extends LegacyContent {
  language: LanguageSupport;
  title: BilingualText;
  description: BilingualText;
  legacyTitle?: string;
  legacyDescription?: string;
}

// Migrate single content item to bilingual format
export const migrateContentToBilingual = (
  content: LegacyContent,
  defaultLanguage: Language = 'english'
): MigratedContent => {
  const migrated: MigratedContent = {
    ...content,
    language: defaultLanguage,
    title: {
      english: content.title || '',
      tamil: defaultLanguage === 'tamil' ? (content.title || '') : '',
    },
    description: {
      english: content.description || '',
      tamil: defaultLanguage === 'tamil' ? (content.description || '') : '',
    },
    legacyTitle: content.title,
    legacyDescription: content.description,
  };

  return migrated;
};

// Migrate array of content items
export const migrateContentArrayToBilingual = (
  contentArray: LegacyContent[],
  defaultLanguage: Language = 'english'
): MigratedContent[] => {
  return contentArray.map(content => 
    migrateContentToBilingual(content, defaultLanguage)
  );
};

// Get localized text with fallback to legacy fields
export const getLocalizedTextWithFallback = (
  content: MigratedContent | LegacyContent,
  language: Language
): string => {
  // If it's already migrated content
  if ('title' in content && typeof content.title === 'object') {
    const bilingualContent = content as MigratedContent;
    return bilingualContent.title[language] || bilingualContent.title.english || '';
  }
  
  // If it's legacy content
  const legacyContent = content as LegacyContent;
  return legacyContent.title || '';
};

// Get localized description with fallback to legacy fields
export const getLocalizedDescriptionWithFallback = (
  content: MigratedContent | LegacyContent,
  language: Language
): string => {
  // If it's already migrated content
  if ('description' in content && typeof content.description === 'object') {
    const bilingualContent = content as MigratedContent;
    return bilingualContent.description[language] || bilingualContent.description.english || '';
  }
  
  // If it's legacy content
  const legacyContent = content as LegacyContent;
  return legacyContent.description || '';
};

// Get localized title with fallback to legacy fields
export const getLocalizedTitleWithFallback = (
  content: MigratedContent | LegacyContent,
  language: Language
): string => {
  // If it's already migrated content
  if ('title' in content && typeof content.title === 'object') {
    const bilingualContent = content as MigratedContent;
    return bilingualContent.title[language] || bilingualContent.title.english || '';
  }
  
  // If it's legacy content
  const legacyContent = content as LegacyContent;
  return legacyContent.title || '';
};

// Check if content is already migrated
export const isContentMigrated = (content: any): boolean => {
  return (
    content &&
    typeof content.title === 'object' &&
    content.title.english !== undefined &&
    content.title.tamil !== undefined
  );
};

// Create bilingual text from single language text
export const createBilingualText = (
  text: string,
  language: Language
): BilingualText => {
  return {
    english: language === 'english' ? text : '',
    tamil: language === 'tamil' ? text : '',
  };
};

// Update existing content with bilingual support
export const updateContentWithBilingual = (
  content: LegacyContent,
  englishTitle: string,
  englishDescription: string,
  tamilTitle: string,
  tamilDescription: string,
  language: LanguageSupport = 'both'
): MigratedContent => {
  return {
    ...content,
    language,
    title: {
      english: englishTitle,
      tamil: tamilTitle,
    },
    description: {
      english: englishDescription,
      tamil: tamilDescription,
    },
    legacyTitle: content.title,
    legacyDescription: content.description,
  };
};

// Migration status tracking
export interface MigrationStatus {
  totalItems: number;
  migratedItems: number;
  pendingItems: number;
  errors: string[];
}

export const getMigrationStatus = (contentArray: any[]): MigrationStatus => {
  const status: MigrationStatus = {
    totalItems: contentArray.length,
    migratedItems: 0,
    pendingItems: 0,
    errors: [],
  };

  contentArray.forEach((content, index) => {
    try {
      if (isContentMigrated(content)) {
        status.migratedItems++;
      } else {
        status.pendingItems++;
      }
    } catch (error) {
      status.errors.push(`Error processing item ${index}: ${error}`);
    }
  });

  return status;
};

// Batch migration utility
export const batchMigrateContent = (
  contentArray: LegacyContent[],
  defaultLanguage: Language = 'english',
  batchSize: number = 10
): Promise<MigratedContent[]> => {
  return new Promise((resolve, reject) => {
    try {
      const migrated: MigratedContent[] = [];
      
      for (let i = 0; i < contentArray.length; i += batchSize) {
        const batch = contentArray.slice(i, i + batchSize);
        const migratedBatch = batch.map(content => 
          migrateContentToBilingual(content, defaultLanguage)
        );
        migrated.push(...migratedBatch);
      }
      
      resolve(migrated);
    } catch (error) {
      reject(error);
    }
  });
};

// Content validation for bilingual format
export const validateBilingualContent = (content: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!content) {
    errors.push('Content is null or undefined');
    return { isValid: false, errors };
  }
  
  if (!content.language) {
    errors.push('Language field is required');
  } else if (!['english', 'tamil', 'both'].includes(content.language)) {
    errors.push('Language must be one of: english, tamil, both');
  }
  
  if (!content.title || typeof content.title !== 'object') {
    errors.push('Title must be a bilingual object');
  } else {
    if (!content.title.english || typeof content.title.english !== 'string') {
      errors.push('English title is required');
    }
    if (!content.title.tamil || typeof content.title.tamil !== 'string') {
      errors.push('Tamil title is required');
    }
  }
  
  if (!content.description || typeof content.description !== 'object') {
    errors.push('Description must be a bilingual object');
  } else {
    if (!content.description.english || typeof content.description.english !== 'string') {
      errors.push('English description is required');
    }
    if (!content.description.tamil || typeof content.description.tamil !== 'string') {
      errors.push('Tamil description is required');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};
