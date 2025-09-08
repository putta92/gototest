import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Language, 
  LanguageContextType, 
  BilingualText, 
  BilingualContent, 
  BilingualMaterial, 
  BilingualMaterialItem,
  LocalizedContent,
  LanguagePreference 
} from '@/types/bilingual';

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = 'user_language_preference';
const DEFAULT_LANGUAGE: Language = 'english';

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [currentLanguage, setCurrentLanguageState] = useState<Language>(DEFAULT_LANGUAGE);
  const [isLoading, setIsLoading] = useState(true);

  // Load language preference from storage on mount
  useEffect(() => {
    loadLanguagePreference();
  }, []);

  // Save language preference to storage when it changes
  useEffect(() => {
    if (!isLoading) {
      saveLanguagePreference(currentLanguage);
    }
  }, [currentLanguage, isLoading]);

  const loadLanguagePreference = async () => {
    try {
      const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (stored) {
        const preference: LanguagePreference = JSON.parse(stored);
        setCurrentLanguageState(preference.language);
      }
    } catch (error) {
      console.error('Error loading language preference:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveLanguagePreference = async (language: Language) => {
    try {
      const preference: LanguagePreference = {
        language,
        lastUpdated: new Date(),
      };
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, JSON.stringify(preference));
    } catch (error) {
      console.error('Error saving language preference:', error);
    }
  };

  const setCurrentLanguage = (language: Language) => {
    setCurrentLanguageState(language);
  };

  // Get localized text from bilingual text object
  const getLocalizedText = (text: BilingualText | string): string => {
    if (typeof text === 'string') {
      return text; // Backward compatibility for existing content
    }
    
    if (!text || typeof text !== 'object') {
      return '';
    }

    // Return the text in current language, fallback to English if not available
    return text[currentLanguage] || text.english || '';
  };

  // Get localized content from bilingual content object
  const getLocalizedContent = (content: BilingualContent): LocalizedContent => {
    return {
      title: getLocalizedText(content.title),
      description: getLocalizedText(content.description),
      language: currentLanguage,
    };
  };

  // Get localized material from bilingual material object
  const getLocalizedMaterial = (material: BilingualMaterial): LocalizedContent => {
    return {
      title: getLocalizedText(material.name),
      description: getLocalizedText(material.description),
      language: currentLanguage,
    };
  };

  // Get localized material item from bilingual material item object
  const getLocalizedMaterialItem = (item: BilingualMaterialItem): LocalizedContent => {
    return {
      title: getLocalizedText(item.title),
      description: item.description ? getLocalizedText(item.description) : '',
      language: currentLanguage,
    };
  };

  const value: LanguageContextType = {
    currentLanguage,
    setCurrentLanguage,
    getLocalizedText,
    getLocalizedContent,
    getLocalizedMaterial,
    getLocalizedMaterialItem,
  };

  // Don't render children until language preference is loaded
  if (isLoading) {
    return null;
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

// Custom hook to use the language context
export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

// Utility hook for getting localized text
export function useLocalizedText() {
  const { getLocalizedText, currentLanguage } = useLanguage();
  return { getLocalizedText, currentLanguage };
}

// Utility hook for getting localized content
export function useLocalizedContent() {
  const { getLocalizedContent, getLocalizedMaterial, getLocalizedMaterialItem, currentLanguage } = useLanguage();
  return { 
    getLocalizedContent, 
    getLocalizedMaterial, 
    getLocalizedMaterialItem, 
    currentLanguage 
  };
}



