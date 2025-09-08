import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { Language } from '@/types/bilingual';

interface ContentLanguageToggleProps {
  contentLanguage: 'english' | 'tamil' | 'both';
  onLanguageChange?: (language: Language) => void;
  style?: any;
}

export default function ContentLanguageToggle({ 
  contentLanguage, 
  onLanguageChange,
  style 
}: ContentLanguageToggleProps) {
  const { currentLanguage, setCurrentLanguage } = useLanguage();

  const handleLanguageChange = (language: Language) => {
    setCurrentLanguage(language);
    if (onLanguageChange) {
      onLanguageChange(language);
    }
  };

  // Don't show toggle if content is not bilingual
  if (contentLanguage !== 'both') {
    return null;
  }

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>View in:</Text>
      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[
            styles.languageButton,
            currentLanguage === 'english' && styles.activeLanguageButton,
          ]}
          onPress={() => handleLanguageChange('english')}
        >
          <Text
            style={[
              styles.languageText,
              currentLanguage === 'english' && styles.activeLanguageText,
            ]}
          >
            English
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.languageButton,
            currentLanguage === 'tamil' && styles.activeLanguageButton,
          ]}
          onPress={() => handleLanguageChange('tamil')}
        >
          <Text
            style={[
              styles.languageText,
              currentLanguage === 'tamil' && styles.activeLanguageText,
            ]}
          >
            தமிழ்
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  label: {
    fontSize: 14,
    color: '#64748b',
    marginRight: 8,
    fontWeight: '500',
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 2,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  languageButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    minWidth: 60,
    alignItems: 'center',
  },
  activeLanguageButton: {
    backgroundColor: '#f97316',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  languageText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748b',
  },
  activeLanguageText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});




