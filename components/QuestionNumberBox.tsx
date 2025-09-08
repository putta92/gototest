import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Animated, Dimensions } from 'react-native';
import { Menu, X, Star } from 'lucide-react-native';

const { width: screenWidth } = Dimensions.get('window');

export interface QuestionStatus {
  index: number;
  status: 'unseen' | 'attempted' | 'unattempted' | 'marked_for_review';
}

interface QuestionNumberBoxProps {
  totalQuestions: number;
  currentQuestion: number;
  selectedAnswers: { [key: number]: number };
  markedForReview: Set<number>;
  onQuestionSelect: (index: number) => void;
  onToggleMarkForReview: (index: number) => void;
}

export default function QuestionNumberBox({
  totalQuestions,
  currentQuestion,
  selectedAnswers,
  markedForReview,
  onQuestionSelect,
  onToggleMarkForReview
}: QuestionNumberBoxProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [slideAnim] = useState(new Animated.Value(-screenWidth * 0.75));

  const getQuestionStatus = (index: number): QuestionStatus['status'] => {
    // Check if marked for review first (highest priority)
    if (markedForReview.has(index)) {
      return 'marked_for_review';
    }
    
    // Check if answered (attempted)
    if (selectedAnswers.hasOwnProperty(index)) {
      return 'attempted';
    }
    
    // Check if this question has been visited but not answered
    if (index < currentQuestion) {
      return 'unattempted';
    }
    
    // Current question - also unattempted unless answered
    if (index === currentQuestion) {
      return 'unattempted';
    }
    
    // Future questions are unseen
    return 'unseen';
  };

  const getStatusColor = (status: QuestionStatus['status']) => {
    switch (status) {
      case 'unseen':
        return '#D1D5DB'; // Light Gray - Unseen
      case 'attempted':
        return '#3B82F6'; // Blue - Attempted
      case 'unattempted':
        return '#F3F4F6'; // Very Light Gray - Unattempted
      case 'marked_for_review':
        return '#EF4444'; // Red - Marked for Review
      default:
        return '#D1D5DB';
    }
  };

  const getStatusIcon = (status: QuestionStatus['status']) => {
    switch (status) {
      case 'marked_for_review':
        return '★';
      case 'attempted':
        return '●';
      case 'unattempted':
        return '○';
      case 'unseen':
        return '○';
      default:
        return '○';
    }
  };

  const getTextColor = (status: QuestionStatus['status'], isCurrentQuestion: boolean) => {
    if (isCurrentQuestion) {
      return '#000'; // Black text for current question (white background)
    }
    
    switch (status) {
      case 'unseen':
      case 'unattempted':
        return '#374151'; // Dark gray text for light backgrounds
      case 'attempted':
      case 'marked_for_review':
        return '#fff'; // White text on colored backgrounds
      default:
        return '#374151';
    }
  };

  const toggleVisibility = () => {
    const toValue = isVisible ? -screenWidth * 0.75 : 0;
    
    Animated.timing(slideAnim, {
      toValue,
      duration: 300,
      useNativeDriver: false,
    }).start();
    
    setIsVisible(!isVisible);
  };

  const getStatusCounts = () => {
    const counts = {
      marked_for_review: 0,
      attempted: 0,
      unattempted: 0,
      unseen: 0
    };

    for (let i = 0; i < totalQuestions; i++) {
      const status = getQuestionStatus(i);
      counts[status]++;
    }

    return counts;
  };

  const counts = getStatusCounts();

  return (
    <>
      {/* Toggle Button */}
      <TouchableOpacity
        style={styles.toggleButton}
        onPress={toggleVisibility}
        activeOpacity={0.7}
      >
        <Menu size={24} color="#333" />
      </TouchableOpacity>

      {/* Sliding Panel */}
      <Animated.View
        style={[
          styles.slidePanel,
          {
            right: slideAnim,
          }
        ]}
      >
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>Question Navigator</Text>
          <TouchableOpacity onPress={toggleVisibility} style={styles.closeButton}>
            <X size={20} color="#666" />
          </TouchableOpacity>
        </View>

        {/* View Instructions */}
        <TouchableOpacity style={styles.instructionsButton}>
          <Text style={styles.instructionsText}>ⓘ View Instructions</Text>
        </TouchableOpacity>

        {/* Status Legend */}
        <View style={styles.legendContainer}>
          <View style={styles.legendItem}>
            <View style={[styles.legendIndicator, { backgroundColor: '#EF4444' }]}>
              <Text style={styles.legendSymbol}>★</Text>
            </View>
            <Text style={styles.legendText}>Marked for Review</Text>
            <Text style={styles.countText}>{counts.marked_for_review}</Text>
          </View>

          <View style={styles.legendItem}>
            <View style={[styles.legendIndicator, { backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#D1D5DB' }]}>
              <Text style={[styles.legendSymbol, { color: '#374151' }]}>○</Text>
            </View>
            <Text style={styles.legendText}>Unattempted</Text>
            <Text style={styles.countText}>{counts.unattempted}</Text>
          </View>

          <View style={styles.legendItem}>
            <View style={[styles.legendIndicator, { backgroundColor: '#3B82F6' }]}>
              <Text style={styles.legendSymbol}>●</Text>
            </View>
            <Text style={styles.legendText}>Attempted</Text>
            <Text style={styles.countText}>{counts.attempted}</Text>
          </View>

          <View style={styles.legendItem}>
            <View style={[styles.legendIndicator, { backgroundColor: '#D1D5DB', borderWidth: 1, borderColor: '#9CA3AF' }]}>
              <Text style={[styles.legendSymbol, { color: '#374151' }]}>○</Text>
            </View>
            <Text style={styles.legendText}>Unseen</Text>
            <Text style={styles.countText}>{counts.unseen}</Text>
          </View>
        </View>

        {/* Questions Grid */}
        <ScrollView style={styles.questionsContainer} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>All Questions</Text>
          <Text style={styles.sectionStats}>
            ★ {counts.marked_for_review}   ● {counts.attempted}   ○ {counts.unattempted}   ○ {counts.unseen}
          </Text>
          
          <View style={styles.questionsGrid}>
            {Array.from({ length: totalQuestions }, (_, index) => {
              const status = getQuestionStatus(index);
              const isCurrentQuestion = index === currentQuestion;
              
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.questionButton,
                    isCurrentQuestion ? styles.currentQuestionButton : {
                      backgroundColor: getStatusColor(status),
                    }
                  ]}
                  onPress={() => onQuestionSelect(index)}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.questionNumber,
                    { color: getTextColor(status, isCurrentQuestion) }
                  ]}>
                    {index + 1}
                  </Text>
                  {isCurrentQuestion && (
                    <View style={styles.currentIndicator} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        {/* Mark for Review Button */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={[
              styles.markButton,
              markedForReview.has(currentQuestion) && styles.markButtonActive
            ]}
            onPress={() => onToggleMarkForReview(currentQuestion)}
            activeOpacity={0.7}
          >
            <Star 
              size={16} 
              color={markedForReview.has(currentQuestion) ? '#EF4444' : '#666'} 
              fill={markedForReview.has(currentQuestion) ? '#EF4444' : 'none'}
            />
            <Text style={[
              styles.markButtonText,
              markedForReview.has(currentQuestion) && styles.markButtonTextActive
            ]}>
              {markedForReview.has(currentQuestion) ? 'Unmark' : 'Mark for Review'}
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Backdrop */}
      {isVisible && (
        <TouchableOpacity
          style={styles.backdrop}
          onPress={toggleVisibility}
          activeOpacity={1}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  toggleButton: {
    position: 'absolute',
    top: 60,
    right: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 1000,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  slidePanel: {
    position: 'absolute',
    top: 0,
    width: screenWidth * 0.75,
    height: '100%',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 999,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 998,
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#F8FAFC',
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  instructionsButton: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  instructionsText: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '500',
  },
  legendContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  legendIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  legendSymbol: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  legendText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  countText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    minWidth: 20,
    textAlign: 'right',
  },
  questionsContainer: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  sectionStats: {
    fontSize: 12,
    color: '#666',
    marginBottom: 16,
  },
  questionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  questionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    position: 'relative',
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  currentQuestionButton: {
    borderColor: '#2563EB',
    borderWidth: 3,
    backgroundColor: '#FFF',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  questionNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  currentIndicator: {
    position: 'absolute',
    bottom: -3,
    left: '50%',
    marginLeft: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2563EB',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  bottomActions: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#F8FAFC',
  },
  markButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f0f0',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  markButtonActive: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  markButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  markButtonTextActive: {
    color: '#EF4444',
  },
});
