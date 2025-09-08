import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';

interface WatermarkProps {
  user: any;
  position?: 'center' | 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  opacity?: number;
  fontSize?: number;
  rotation?: number;
  color?: string;
  backgroundColor?: string;
}

export default function Watermark({ 
  user, 
  position = 'center',
  opacity = 0.3,
  fontSize = 16,
  rotation = -45,
  color = 'rgba(0, 0, 0, 0.3)',
  backgroundColor = 'rgba(255, 255, 255, 0.1)'
}: WatermarkProps) {
  if (!user) return null;
  
  const watermarkText = `${user.email || 'Unknown'} • ${user.displayName || user.username || 'User'}`;
  
  const getPositionStyle = () => {
    switch (position) {
      case 'bottom-right':
        return { bottom: 20, right: 20, top: 'auto', left: 'auto' };
      case 'bottom-left':
        return { bottom: 20, left: 20, top: 'auto', right: 'auto' };
      case 'top-right':
        return { top: 20, right: 20, bottom: 'auto', left: 'auto' };
      case 'top-left':
        return { top: 20, left: 20, bottom: 'auto', right: 'auto' };
      case 'center':
      default:
        return { top: '50%', left: '50%', bottom: 'auto', right: 'auto' };
    }
  };

  const getTransformStyle = () => {
    const baseTransform = [];
    
    if (position === 'center') {
      baseTransform.push({ translateX: -50 }, { translateY: -50 });
    }
    
    if (rotation !== 0) {
      baseTransform.push({ rotate: `${rotation}deg` });
    }
    
    return baseTransform;
  };

  return (
    <View style={[
      styles.watermarkContainer,
      getPositionStyle(),
      {
        backgroundColor,
        transform: getTransformStyle(),
      }
    ]}>
      <Text style={[
        styles.watermarkText,
        {
          fontSize,
          color,
          opacity,
        }
      ]}>
        {watermarkText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  watermarkContainer: {
    position: 'absolute',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    zIndex: 10,
    ...Platform.select({
      web: {
        userSelect: 'none',
        pointerEvents: 'none',
      },
    }),
  },
  watermarkText: {
    fontWeight: '600',
    textAlign: 'center',
    textShadowColor: 'rgba(255, 255, 255, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    ...Platform.select({
      web: {
        fontFamily: 'Inter, system-ui, sans-serif',
      },
    }),
  },
});



