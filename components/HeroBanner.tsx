import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Platform,
} from 'react-native';
import { HeroBanner as HeroBannerType } from '@/types/firebase';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react-native';
import { useRouter } from 'expo-router';

interface HeroBannerProps {
  banners: HeroBannerType[];
  onBannerPress?: (banner: HeroBannerType) => void;
}

const { width: screenWidth } = Dimensions.get('window');

export default function HeroBanner({ banners, onBannerPress }: HeroBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoSlideEnabled, setAutoSlideEnabled] = useState(true);
  const scrollViewRef = useRef<ScrollView>(null);
  const router = useRouter();

  // Auto-slide effect
  useEffect(() => {
    if (!autoSlideEnabled || banners.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % banners.length;
        scrollToIndex(nextIndex);
        return nextIndex;
      });
    }, 5000); // 5 seconds

    return () => clearInterval(interval);
  }, [currentIndex, autoSlideEnabled, banners.length]);

  const scrollToIndex = (index: number) => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        x: index * screenWidth,
        animated: true,
      });
    }
  };

  const handleScroll = (event: any) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / screenWidth);
    setCurrentIndex(index);
  };

  const goToNext = () => {
    const nextIndex = (currentIndex + 1) % banners.length;
    setCurrentIndex(nextIndex);
    scrollToIndex(nextIndex);
  };

  const goToPrevious = () => {
    const prevIndex = currentIndex === 0 ? banners.length - 1 : currentIndex - 1;
    setCurrentIndex(prevIndex);
    scrollToIndex(prevIndex);
  };

  const handleBannerPress = (banner: HeroBannerType) => {
    if (onBannerPress) {
      onBannerPress(banner);
    } else if (banner.linkUrl) {
      // Handle external link or internal navigation
      if (banner.linkUrl.startsWith('http')) {
        // For web, you might want to open in a new tab
        if (Platform.OS === 'web') {
          window.open(banner.linkUrl, '_blank');
        }
      } else {
        // Internal navigation
        router.push(banner.linkUrl as any);
      }
    }
  };

  if (!banners || banners.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {banners.map((banner, index) => (
          <TouchableOpacity
            key={banner.id}
            style={styles.bannerContainer}
            onPress={() => handleBannerPress(banner)}
            activeOpacity={0.9}
          >
            <Image
              source={{ uri: banner.imageUrl }}
              style={styles.bannerImage}
              resizeMode="cover"
            />
            
            {/* Overlay gradient */}
            <View style={[styles.overlay, { backgroundColor: banner.backgroundColor || 'rgba(0,0,0,0.4)' }]} />
            
            {/* Content */}
            <View style={styles.content}>
              <Text style={[styles.title, { color: banner.textColor || '#FFFFFF' }]}>
                {banner.title}
              </Text>
              
              {banner.subtitle && (
                <Text style={[styles.subtitle, { color: banner.textColor || '#FFFFFF' }]}>
                  {banner.subtitle}
                </Text>
              )}
              
              {banner.buttonText && banner.linkUrl && (
                <View style={styles.buttonContainer}>
                  <View style={[styles.button, { backgroundColor: banner.textColor || '#FFFFFF' }]}>
                    <Text style={[styles.buttonText, { color: banner.backgroundColor || '#000000' }]}>
                      {banner.buttonText}
                    </Text>
                    <ExternalLink size={16} color={banner.backgroundColor || '#000000'} />
                  </View>
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Navigation arrows */}
      {banners.length > 1 && (
        <>
          <TouchableOpacity
            style={[styles.navButton, styles.prevButton]}
            onPress={goToPrevious}
            activeOpacity={0.7}
          >
            <ChevronLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.navButton, styles.nextButton]}
            onPress={goToNext}
            activeOpacity={0.7}
          >
            <ChevronRight size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </>
      )}

      {/* Dots indicator */}
      {banners.length > 1 && (
        <View style={styles.dotsContainer}>
          {banners.map((_, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.dot,
                index === currentIndex && styles.activeDot
              ]}
              onPress={() => {
                setCurrentIndex(index);
                scrollToIndex(index);
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    height: 300,
    backgroundColor: '#F3F4F6',
  },
  scrollView: {
    flex: 1,
  },
  bannerContainer: {
    width: screenWidth,
    height: 300,
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  content: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    paddingBottom: 60, // Extra space for dots
  },
  title: {
    fontSize: 28,
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#FFFFFF',
    marginBottom: 16,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  buttonContainer: {
    alignSelf: 'flex-start',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  buttonText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
  navButton: {
    position: 'absolute',
    top: '50%',
    transform: [{ translateY: -20 }],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  prevButton: {
    left: 16,
  },
  nextButton: {
    right: 16,
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  activeDot: {
    backgroundColor: '#FFFFFF',
    width: 24,
  },
});





















