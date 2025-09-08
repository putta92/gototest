import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, Clock, CheckCircle, X, Trophy, BarChart3, Target, Timer, Award, Home } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { MockTestService } from '@/services/mockTestService';
import { MockTest } from '@/types/firebase';

export default function MockTestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [mockTest, setMockTest] = useState<MockTest | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [mockTestStarted, setMockTestStarted] = useState(false);
  const [mockTestCompleted, setMockTestCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showResults, setShowResults] = useState(false);
  const [mockTestResults, setMockTestResults] = useState<{
    score: number;
    correctAnswers: number;
    wrongAnswers: number;
    unattempted: number;
    timeSpent: number;
    totalQuestions: number;
  } | null>(null);

  useEffect(() => {
    if (id) {
      loadMockTest();
    }
  }, [id]);

  useEffect(() => {
    if (mockTestStarted && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleMockTestComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [mockTestStarted]);

  const loadMockTest = async () => {
    try {
      setLoading(true);
      const mockTestData = await MockTestService.getMockTestById(id!);
      
      if (mockTestData) {
        setMockTest(mockTestData);
        setTimeRemaining(mockTestData.duration * 60);
      } else {
        Alert.alert('Error', 'Mock test not found');
      }
    } catch (error) {
      console.error('Error loading mock test:', error);
      Alert.alert('Error', 'Failed to load mock test');
    } finally {
      setLoading(false);
    }
  };

  const handleStartMockTest = () => {
    setMockTestStarted(true);
  };

  const handleAnswerSelect = (questionIndex: number, answerIndex: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
  };

  const handleMockTestComplete = async () => {
    if (!mockTest || !user) return;

    setMockTestCompleted(true);
    setMockTestStarted(false);
    
    let correctCount = 0;
    let unattemptedCount = 0;
    
    mockTest.questions.forEach((question, index) => {
      if (selectedAnswers[index] === undefined) {
        unattemptedCount++;
      } else if (selectedAnswers[index] === question.correctAnswer) {
        correctCount++;
      }
    });

    const wrongCount = mockTest.questions.length - correctCount - unattemptedCount;
    const percentage = Math.round((correctCount / mockTest.questions.length) * 100);
    const timeSpent = (mockTest.duration * 60) - timeRemaining;

    const results = {
      score: percentage,
      correctAnswers: correctCount,
      wrongAnswers: wrongCount,
      unattempted: unattemptedCount,
      timeSpent,
      totalQuestions: mockTest.questions.length
    };

    setMockTestResults(results);

    try {
      await MockTestService.saveMockTestAttempt({
        mockTestId: id!,
        userId: user.id,
        answers: selectedAnswers,
        score: percentage,
        correctAnswers: correctCount,
        wrongAnswers: wrongCount,
        unattempted: unattemptedCount,
        timeSpent,
        questionWiseStats: {},
        completedAt: new Date()
      });
    } catch (error) {
      console.error('Error saving mock test attempt:', error);
    }

    // Automatically show results after completion
    setShowResults(true);
  };

  const handleViewResults = () => {
    setShowResults(true);
  };

  const handleBackToHome = () => {
    router.push('/(tabs)');
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getAnswerLetter = (index: number) => {
    return String.fromCharCode(65 + index);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10B981';
    if (score >= 60) return '#F59E0B';
    return '#EF4444';
  };

  const getScoreMessage = (score: number) => {
    if (score >= 90) return 'Excellent!';
    if (score >= 80) return 'Great job!';
    if (score >= 70) return 'Good work!';
    if (score >= 60) return 'Not bad!';
    return 'Keep practicing!';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading mock test...</Text>
      </View>
    );
  }

  if (!mockTest) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Mock test not found</Text>
      </View>
    );
  }

  // Results Screen
  if (showResults && mockTestResults) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backIcon} onPress={() => setShowResults(false)}>
            <ArrowLeft size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Test Results</Text>
        </View>

        <ScrollView style={styles.resultsContainer}>
          <View style={styles.resultsHeader}>
            <Trophy size={48} color={getScoreColor(mockTestResults.score)} />
            <Text style={styles.resultsTitle}>{mockTest.title}</Text>
            <Text style={[styles.scoreText, { color: getScoreColor(mockTestResults.score) }]}>
              {mockTestResults.score}%
            </Text>
            <Text style={styles.scoreMessage}>{getScoreMessage(mockTestResults.score)}</Text>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <CheckCircle size={24} color="#10B981" />
              <Text style={styles.statNumber}>{mockTestResults.correctAnswers}</Text>
              <Text style={styles.statLabel}>Correct</Text>
            </View>
            
            <View style={styles.statCard}>
              <X size={24} color="#EF4444" />
              <Text style={styles.statNumber}>{mockTestResults.wrongAnswers}</Text>
              <Text style={styles.statLabel}>Wrong</Text>
            </View>
            
            <View style={styles.statCard}>
              <Target size={24} color="#6B7280" />
              <Text style={styles.statNumber}>{mockTestResults.unattempted}</Text>
              <Text style={styles.statLabel}>Unattempted</Text>
            </View>
            
            <View style={styles.statCard}>
              <Timer size={24} color="#3B82F6" />
              <Text style={styles.statNumber}>{formatTime(mockTestResults.timeSpent)}</Text>
              <Text style={styles.statLabel}>Time Taken</Text>
            </View>
          </View>

          <View style={styles.progressSection}>
            <Text style={styles.sectionTitle}>Performance Breakdown</Text>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    width: `${(mockTestResults.correctAnswers / mockTestResults.totalQuestions) * 100}%`,
                    backgroundColor: '#10B981'
                  }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>
              {mockTestResults.correctAnswers} out of {mockTestResults.totalQuestions} questions correct
            </Text>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.primaryButton} onPress={handleBackToHome}>
              <Home size={20} color="#fff" />
              <Text style={styles.primaryButtonText}>Back to Home</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  // Mock Test Info Screen
  if (!mockTestStarted && !mockTestCompleted) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backIcon} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mock Test</Text>
        </View>

        <View style={styles.mockTestInfo}>
          <Text style={styles.mockTestTitle}>{mockTest.title}</Text>
          <Text style={styles.mockTestDescription}>{mockTest.description}</Text>
          
          <View style={styles.mockTestDetails}>
            <View style={styles.detailItem}>
              <Clock size={20} color="#666" />
              <Text style={styles.detailText}>Duration: {mockTest.duration} minutes</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailText}>Questions: {mockTest.totalQuestions}</Text>
            </View>
            {mockTest.showInstantAnswers && (
              <View style={styles.detailItem}>
                <CheckCircle size={20} color="#10B981" />
                <Text style={styles.detailText}>Instant feedback enabled</Text>
              </View>
            )}
          </View>

          <TouchableOpacity style={styles.startButton} onPress={handleStartMockTest}>
            <Text style={styles.startButtonText}>Start Mock Test</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Mock Test Questions Screen
  const currentQ = mockTest.questions[currentQuestion];
  
  if (!currentQ) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Question not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backIcon} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mock Test</Text>
      </View>

      <View style={styles.mockTestContainer}>
        <View style={styles.mockTestHeader}>
          <Text style={styles.questionCounter}>
            Question {currentQuestion + 1} of {mockTest.questions.length}
          </Text>
          
          <View style={styles.timerContainer}>
            <Clock size={16} color="#ff6b6b" />
            <Text style={styles.timer}>
              {formatTime(timeRemaining)}
            </Text>
          </View>
        </View>

        <ScrollView style={styles.questionContainer}>
          <Text style={styles.questionText}>{currentQ.text}</Text>
          
          {/* Question Image */}
          {currentQ.image && (
            <View style={styles.questionImageContainer}>
              <Image source={{ uri: currentQ.image }} style={styles.questionImageDisplay} />
            </View>
          )}
          
          {currentQ.options && currentQ.options.map((option, index) => {
            const isSelected = selectedAnswers[currentQuestion] === index;
            const isCorrect = index === currentQ.correctAnswer;
            const showFeedback = mockTest.showInstantAnswers && isSelected;
            
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  isSelected && styles.selectedOption,
                  showFeedback && (isCorrect ? styles.correctOption : styles.wrongOption)
                ]}
                onPress={() => handleAnswerSelect(currentQuestion, index)}
                disabled={showFeedback}
              >
                <View style={styles.optionContent}>
                  <View style={styles.optionLetter}>
                    <Text style={[
                      styles.optionLetterText,
                      isSelected && styles.selectedOptionLetterText,
                      showFeedback && (isCorrect ? styles.correctOptionLetterText : styles.wrongOptionLetterText)
                    ]}>
                      {getAnswerLetter(index)}
                    </Text>
                  </View>
                  <Text style={[
                    styles.optionText,
                    isSelected && styles.selectedOptionText,
                    showFeedback && (isCorrect ? styles.correctOptionText : styles.wrongOptionText)
                  ]}>
                    {option}
                  </Text>
                </View>
                
                {showFeedback && (
                  <View style={styles.feedbackIcon}>
                    {isCorrect ? (
                      <CheckCircle size={20} color="#10B981" />
                    ) : (
                      <X size={20} color="#EF4444" />
                    )}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.navigationContainer}>
          <TouchableOpacity
            style={[styles.navButton, currentQuestion === 0 && styles.disabledButton]}
            onPress={() => setCurrentQuestion(prev => prev - 1)}
            disabled={currentQuestion === 0}
          >
            <Text style={styles.navButtonText}>Previous</Text>
          </TouchableOpacity>

          {currentQuestion === mockTest.questions.length - 1 ? (
            <TouchableOpacity 
              style={styles.completeButton} 
              onPress={handleMockTestComplete}
            >
              <Text style={styles.completeButtonText}>Complete</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={styles.navButton} 
              onPress={() => setCurrentQuestion(prev => prev + 1)}
            >
              <Text style={styles.navButtonText}>Next</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backIcon: {
    marginRight: 16,
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#ff6b6b',
  },
  mockTestInfo: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  mockTestTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  mockTestDescription: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 22,
  },
  mockTestDetails: {
    marginBottom: 32,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    justifyContent: 'center',
  },
  detailText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 8,
  },
  startButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignSelf: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  mockTestContainer: {
    flex: 1,
  },
  mockTestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  questionCounter: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff5f5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  timer: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ff6b6b',
    marginLeft: 4,
  },
  questionContainer: {
    flex: 1,
    padding: 20,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 24,
    lineHeight: 24,
  },
  optionButton: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedOption: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  correctOption: {
    backgroundColor: '#F0FDF4',
    borderColor: '#10B981',
    borderWidth: 2,
  },
  wrongOption: {
    backgroundColor: '#FEF2F2',
    borderColor: '#EF4444',
    borderWidth: 2,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionLetter: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionLetterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  selectedOptionLetterText: {
    color: '#fff',
  },
  correctOptionLetterText: {
    color: '#10B981',
    backgroundColor: '#D1FAE5',
  },
  wrongOptionLetterText: {
    color: '#EF4444',
    backgroundColor: '#FEE2E2',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  selectedOptionText: {
    color: '#fff',
  },
  correctOptionText: {
    color: '#065F46',
    fontWeight: '600',
  },
  wrongOptionText: {
    color: '#991B1B',
    fontWeight: '600',
  },
  feedbackIcon: {
    position: 'absolute',
    right: 16,
    top: 16,
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  navButton: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 0.45,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  completeButton: {
    backgroundColor: '#28a745',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 0.45,
    alignItems: 'center',
  },
  completeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  // Results Screen Styles
  resultsContainer: {
    flex: 1,
    padding: 20,
  },
  resultsHeader: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  scoreText: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  scoreMessage: {
    fontSize: 18,
    color: '#666',
    fontWeight: '500',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    width: '48%',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  progressSection: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  actionButtons: {
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  questionImageContainer: {
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  questionImageDisplay: {
    width: '100%',
    height: 200,
    resizeMode: 'contain',
  },
});
