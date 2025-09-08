import { 
  Language, 
  LanguageSupport, 
  BilingualText, 
  BilingualContent, 
  BilingualMaterial, 
  BilingualMaterialItem,
  LocalizedContent,
  ContentLanguageStats,
  LanguageFilter 
} from '@/types/bilingual';

// Core localization functions
export const getLocalizedText = (
  text: BilingualText | string, 
  language: Language
): string => {
  if (typeof text === 'string') {
    return text; // Backward compatibility for existing content
  }
  
  if (!text || typeof text !== 'object') {
    return '';
  }

  // Return the text in specified language, fallback to English if not available
  return text[language] || text.english || '';
};

export const getLocalizedContent = (
  content: BilingualContent, 
  language: Language
): LocalizedContent => {
  return {
    title: getLocalizedText(content.title, language),
    description: getLocalizedText(content.description, language),
    language,
  };
};

export const getLocalizedMaterial = (
  material: BilingualMaterial, 
  language: Language
): LocalizedContent => {
  return {
    title: getLocalizedText(material.name, language),
    description: getLocalizedText(material.description, language),
    language,
  };
};

export const getLocalizedMaterialItem = (
  item: BilingualMaterialItem, 
  language: Language
): LocalizedContent => {
  return {
    title: getLocalizedText(item.title, language),
    description: item.description ? getLocalizedText(item.description, language) : '',
    language,
  };
};

// Content filtering functions
export const filterContentByLanguage = <T extends { language: LanguageSupport }>(
  content: T[], 
  language: LanguageSupport
): T[] => {
  if (language === 'both') {
    return content;
  }
  
  return content.filter(item => 
    item.language === language || item.language === 'both'
  );
};

export const getContentLanguageStats = <T extends { language: LanguageSupport }>(
  content: T[]
): ContentLanguageStats => {
  const stats: ContentLanguageStats = {
    totalContent: content.length,
    englishOnly: 0,
    tamilOnly: 0,
    bilingual: 0,
  };

  content.forEach(item => {
    switch (item.language) {
      case 'english':
        stats.englishOnly++;
        break;
      case 'tamil':
        stats.tamilOnly++;
        break;
      case 'both':
        stats.bilingual++;
        break;
    }
  });

  return stats;
};

export const getLanguageFilters = <T extends { language: LanguageSupport }>(
  content: T[]
): LanguageFilter[] => {
  const stats = getContentLanguageStats(content);
  
  return [
    {
      language: 'both',
      label: 'All Languages',
      count: stats.totalContent,
    },
    {
      language: 'english',
      label: 'English Only',
      count: stats.englishOnly,
    },
    {
      language: 'tamil',
      label: 'Tamil Only',
      count: stats.tamilOnly,
    },
  ];
};

// Validation functions
export const validateBilingualText = (text: BilingualText): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!text.english || text.english.trim() === '') {
    errors.push('English text is required');
  }
  
  if (!text.tamil || text.tamil.trim() === '') {
    errors.push('Tamil text is required');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const createBilingualText = (
  english: string, 
  tamil: string
): BilingualText => {
  return {
    english: english.trim(),
    tamil: tamil.trim(),
  };
};

// Migration utilities for existing content
export const migrateToBilingual = <T extends { title?: string; description?: string }>(
  content: T,
  language: Language = 'english'
): T & { title: BilingualText; description: BilingualText } => {
  return {
    ...content,
    title: {
      english: content.title || '',
      tamil: language === 'tamil' ? (content.title || '') : '',
    },
    description: {
      english: content.description || '',
      tamil: language === 'tamil' ? (content.description || '') : '',
    },
  };
};

// Search utilities
export const searchInBilingualText = (
  text: BilingualText | string,
  query: string,
  language?: Language
): boolean => {
  if (typeof text === 'string') {
    return text.toLowerCase().includes(query.toLowerCase());
  }

  if (language) {
    return getLocalizedText(text, language).toLowerCase().includes(query.toLowerCase());
  }

  // Search in both languages
  return (
    text.english.toLowerCase().includes(query.toLowerCase()) ||
    text.tamil.toLowerCase().includes(query.toLowerCase())
  );
};

// Language detection utilities
export const detectLanguage = (text: string): Language => {
  // Simple Tamil script detection
  const tamilRegex = /[\u0B80-\u0BFF]/;
  return tamilRegex.test(text) ? 'tamil' : 'english';
};

export const isTamilText = (text: string): boolean => {
  return detectLanguage(text) === 'tamil';
};

export const isEnglishText = (text: string): boolean => {
  return detectLanguage(text) === 'english';
};

// Content creation helpers
export const createBilingualContent = (
  englishTitle: string,
  englishDescription: string,
  tamilTitle: string,
  tamilDescription: string,
  language: LanguageSupport = 'both'
): BilingualContent => {
  return {
    language,
    title: createBilingualText(englishTitle, tamilTitle),
    description: createBilingualText(englishDescription, tamilDescription),
  };
};

export const createBilingualMaterial = (
  englishName: string,
  englishDescription: string,
  tamilName: string,
  tamilDescription: string,
  language: LanguageSupport = 'both'
): BilingualMaterial => {
  return {
    language,
    name: createBilingualText(englishName, tamilName),
    description: createBilingualText(englishDescription, tamilDescription),
  };
};

// Display utilities
export const getLanguageLabel = (language: LanguageSupport): string => {
  switch (language) {
    case 'english':
      return 'English';
    case 'tamil':
      return 'தமிழ்';
    case 'both':
      return 'Both Languages';
    default:
      return 'Unknown';
  }
};

export const getLanguageIcon = (language: LanguageSupport): string => {
  switch (language) {
    case 'english':
      return '🇺🇸';
    case 'tamil':
      return '🇮🇳';
    case 'both':
      return '🌐';
    default:
      return '❓';
  }
};



