import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { BilingualFormFieldProps, BilingualText } from '@/types/bilingual';
import { useLanguage } from '@/contexts/LanguageContext';

export default function BilingualFormField({
  label,
  value,
  onChange,
  required = false,
  multiline = false,
  placeholder,
  error,
  disabled = false,
}: BilingualFormFieldProps) {
  const { currentLanguage } = useLanguage();
  const [activeLanguage, setActiveLanguage] = useState<'english' | 'tamil'>(currentLanguage);
  
  // Sync with global language context
  useEffect(() => {
    setActiveLanguage(currentLanguage);
  }, [currentLanguage]);

  const handleTextChange = (text: string, language: 'english' | 'tamil') => {
    const newValue: BilingualText = {
      ...value,
      [language]: text,
    };
    
    // If the other language is empty, use the same text for both languages
    const otherLanguage = language === 'english' ? 'tamil' : 'english';
    if (!value[otherLanguage] || value[otherLanguage].trim() === '') {
      newValue[otherLanguage] = text;
    }
    
    onChange(newValue);
  };

  const getPlaceholderText = (language: 'english' | 'tamil'): string => {
    if (placeholder) {
      return placeholder[language] || '';
    }
    return `Enter ${language === 'english' ? 'English' : 'Tamil'} ${label.toLowerCase()}`;
  };

  const getErrorText = (): string => {
    if (!error) return '';
    
    // If error is a string, return it
    if (typeof error === 'string') return error;
    
    // If error is an object with language-specific errors
    if (typeof error === 'object' && error.english && error.tamil) {
      return error[activeLanguage] || error.english || '';
    }
    
    return '';
  };

  return (
    <View style={styles.container}>
      {/* Label */}
      <View style={styles.labelContainer}>
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      </View>

      {/* Language Toggle */}
      <View style={styles.languageToggleContainer}>
        <View style={styles.languageToggle}>
          <TouchableOpacity
            style={[
              styles.languageTab,
              activeLanguage === 'english' && styles.activeLanguageTab,
            ]}
            onPress={() => setActiveLanguage('english')}
          >
            <Text
              style={[
                styles.languageTabText,
                activeLanguage === 'english' && styles.activeLanguageTabText,
              ]}
            >
              English
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.languageTab,
              activeLanguage === 'tamil' && styles.activeLanguageTab,
            ]}
            onPress={() => setActiveLanguage('tamil')}
          >
            <Text
              style={[
                styles.languageTabText,
                activeLanguage === 'tamil' && styles.activeLanguageTabText,
              ]}
            >
              தமிழ்
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Input Fields */}
      <View style={styles.inputContainer}>
        {/* English Input */}
        {activeLanguage === 'english' && (
          <TextInput
            style={[
              styles.input,
              multiline && styles.multilineInput,
              error && styles.inputError,
              disabled && styles.inputDisabled,
            ]}
            value={value.english || value.tamil || ''}
            onChangeText={(text) => handleTextChange(text, 'english')}
            placeholder={getPlaceholderText('english')}
            multiline={multiline}
            numberOfLines={multiline ? 4 : 1}
            editable={!disabled}
            textAlignVertical={multiline ? 'top' : 'center'}
          />
        )}

        {/* Tamil Input */}
        {activeLanguage === 'tamil' && (
          <TextInput
            style={[
              styles.input,
              multiline && styles.multilineInput,
              error && styles.inputError,
              disabled && styles.inputDisabled,
            ]}
            value={value.tamil || value.english || ''}
            onChangeText={(text) => handleTextChange(text, 'tamil')}
            placeholder={getPlaceholderText('tamil')}
            multiline={multiline}
            numberOfLines={multiline ? 4 : 1}
            editable={!disabled}
            textAlignVertical={multiline ? 'top' : 'center'}
          />
        )}
      </View>

      {/* Error Message */}
      {error && (
        <Text style={styles.errorText}>{getErrorText()}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  labelContainer: {
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    ...Platform.select({
      web: {
        fontFamily: 'Inter, system-ui, sans-serif',
      },
    }),
  },
  required: {
    color: '#ef4444',
  },
  languageToggleContainer: {
    marginBottom: 8,
  },
  languageToggle: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 2,
  },
  languageTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  activeLanguageTab: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  languageTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  activeLanguageTabText: {
    color: '#1f2937',
    fontWeight: '600',
  },
  inputContainer: {
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1f2937',
    backgroundColor: '#ffffff',
    ...Platform.select({
      web: {
        fontFamily: 'Inter, system-ui, sans-serif',
      },
    }),
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#ef4444',
  },
  inputDisabled: {
    backgroundColor: '#f9fafb',
    color: '#6b7280',
  },
  errorText: {
    fontSize: 14,
    color: '#ef4444',
    marginTop: 4,
  },
});

