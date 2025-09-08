import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Language, LanguageToggleProps } from '@/types/bilingual';

export default function LanguageToggle({ 
  selectedLanguage, 
  onLanguageChange, 
  showBoth = false,
  disabled = false,
  size = 'medium'
}: LanguageToggleProps) {
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          container: styles.containerSmall,
          segment: styles.segmentSmall,
          text: styles.textSmall,
        };
      case 'large':
        return {
          container: styles.containerLarge,
          segment: styles.segmentLarge,
          text: styles.textLarge,
        };
      default:
        return {
          container: styles.containerMedium,
          segment: styles.segmentMedium,
          text: styles.textMedium,
        };
    }
  };

  const sizeStyles = getSizeStyles();

  const handleLanguageChange = (language: Language) => {
    if (!disabled) {
      onLanguageChange(language);
    }
  };

  return (
    <View style={[styles.wrapper, disabled && styles.disabled]}>
      <View style={[styles.container, sizeStyles.container]}>
        {/* Tamil Segment */}
        <TouchableOpacity
          style={[
            styles.segment,
            sizeStyles.segment,
            styles.leftSegment,
            selectedLanguage === 'tamil' && styles.selectedSegment,
            selectedLanguage === 'tamil' && styles.selectedLeftSegment,
          ]}
          onPress={() => handleLanguageChange('tamil')}
          disabled={disabled}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.text,
              sizeStyles.text,
              selectedLanguage === 'tamil' && styles.selectedText,
            ]}
          >
            தமிழ்
          </Text>
        </TouchableOpacity>

        {/* English Segment */}
        <TouchableOpacity
          style={[
            styles.segment,
            sizeStyles.segment,
            styles.rightSegment,
            selectedLanguage === 'english' && styles.selectedSegment,
            selectedLanguage === 'english' && styles.selectedRightSegment,
          ]}
          onPress={() => handleLanguageChange('english')}
          disabled={disabled}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.text,
              sizeStyles.text,
              selectedLanguage === 'english' && styles.selectedText,
            ]}
          >
            English
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  container: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  containerSmall: {
    height: 32,
  },
  containerMedium: {
    height: 40,
  },
  containerLarge: {
    height: 48,
  },
  segment: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRightWidth: 1,
    borderRightColor: '#e5e7eb',
  },
  segmentSmall: {
    paddingHorizontal: 12,
  },
  segmentMedium: {
    paddingHorizontal: 16,
  },
  segmentLarge: {
    paddingHorizontal: 20,
  },
  leftSegment: {
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
  },
  rightSegment: {
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
    borderRightWidth: 0,
  },
  selectedSegment: {
    backgroundColor: '#f97316', // Orange color matching the image
  },
  selectedLeftSegment: {
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
  },
  selectedRightSegment: {
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
  },
  text: {
    fontWeight: '600',
    color: '#f97316', // Orange text for unselected
    textAlign: 'center',
    ...Platform.select({
      web: {
        fontFamily: 'Inter, system-ui, sans-serif',
      },
    }),
  },
  textSmall: {
    fontSize: 12,
  },
  textMedium: {
    fontSize: 14,
  },
  textLarge: {
    fontSize: 16,
  },
  selectedText: {
    color: '#ffffff', // White text for selected
    fontWeight: '700',
  },
});



