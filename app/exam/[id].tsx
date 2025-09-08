import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, BackHandler, Image } from 'react-native';
import { useLocalSearchParams, router, useFocusEffect } from 'expo-router';
import { ArrowLeft, Clock, CircleCheck as CheckCircle, X, Trophy, RotateCcw, Chrome as Home, Pause, Play, Star } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/contexts/AuthContext';
import { FirestoreService } from '@/services/firestoreService';
import { SimpleAnalyticsService } from '@/services/simpleAnalyticsService';
import { Exam } from '@/types/firebase';
import QuestionNumberBox from '@/components/QuestionNumberBox';

export default function ExamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [exam, setExam] = useState<Exam | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [examStarted, setExamStarted] = useState(false);
  const [examPaused, setExamPaused] = useState(false);
  const [examCompleted, setExamCompleted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [examResults, setExamResults] = useState<{
    score: number;
    totalQuestions: number;
    percentage: number;
    passed: boolean;
    timeSpent: number;
    correctAnswers: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadExam();
    }
  }, [id]);

  useEffect(() => {
    if (examStarted && !examPaused && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleExamComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [examStarted, examPaused]);

  // Handle hardware back button and navigation
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        return handleBackNavigation();
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      
      return () => subscription?.remove();
    }, [examStarted, examCompleted])
  );

  // Handle browser tab/window close protection (web only)
  useEffect(() => {
    if (examStarted && !examCompleted && typeof window !== 'undefined' && window.addEventListener) {
      const handleBeforeUnload = (event: BeforeUnloadEvent) => {
        event.preventDefault();
        event.returnValue = 'Are you sure you want to leave? Your exam progress will be lost.';
        return 'Are you sure you want to leave? Your exam progress will be lost.';
      };

      try {
        window.addEventListener('beforeunload', handleBeforeUnload);
        
        return () => {
          window.removeEventListener('beforeunload', handleBeforeUnload);
        };
      } catch (error) {
        console.log('Browser protection not available in this environment');
      }
    }
  }, [examStarted, examCompleted]);

  const loadExam = async () => {
    try {
      setLoading(true);
      console.log('Loading exam with ID:', id);
      
      const examData = await FirestoreService.get<Exam>('exams', id!);
      
      if (examData) {
        console.log('Exam loaded:', examData);
        setExam(examData);
        setTimeRemaining(examData.duration * 60);
        console.log('Initial timer set to:', examData.duration * 60, 'seconds');
        
        // Record analytics for exam view
        try {
          await SimpleAnalyticsService.recordView(
            'exam',
            examData.id,
            examData.title,
            user?.id,
            user?.email,
            user?.role
          );
          console.log('📊 Analytics: Exam view recorded');
        } catch (error) {
          console.error('Error recording exam view analytics:', error);
        }
        
        // Check for saved exam state after exam data is loaded
        // Use setTimeout to ensure state is set before checking for saved state
        console.log('Scheduling loadExamState check...');
        setTimeout(async () => {
          console.log('Running loadExamState check now...');
          console.log('Route ID:', id);
          console.log('Exam data ID:', examData.id);
          console.log('Current user ID:', user?.id);
          await loadExamState();
        }, 100);
      } else {
        console.error('Exam not found');
        Alert.alert('Error', 'Exam not found', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      }
    } catch (error) {
      console.error('Error loading exam:', error);
      Alert.alert('Error', 'Failed to load exam', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleStartExam = () => {
    setExamStarted(true);
    setExamPaused(false);
  };

  const handlePauseExam = async () => {
    Alert.alert(
      "Pause Exam",
      "Are you sure you want to pause the exam? The timer will stop but you can resume anytime.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Pause",
          style: "default",
          onPress: async () => {
            // Save current state before pausing
            await saveExamState();
            setExamPaused(true);
          }
        }
      ]
    );
  };

  const handleResumeExam = () => {
    setExamPaused(false);
  };

  const handleBackNavigation = () => {
    if (examStarted && !examCompleted) {
      Alert.alert(
        "Exit Exam",
        "Do you want to save your progress and exit, or exit without saving?",
        [
          {
            text: "Cancel",
            style: "cancel"
          },
          {
            text: "Save & Exit",
            style: "default",
            onPress: async () => {
              setExamPaused(true);
              await saveExamState();
              router.back();
            }
          },
          {
            text: "Exit Without Saving",
            style: "destructive",
            onPress: async () => {
              await clearExamState();
              router.back();
            }
          }
        ]
      );
      return true; // Prevent default back action
    }
    return false; // Allow default back action
  };

  const handleAnswerSelect = (questionIndex: number, answerIndex: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
    
    // Auto-save state when answer is selected
    setTimeout(saveExamState, 1000);
  };

  const handleNextQuestion = () => {
    if (exam && currentQuestion < exam.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleExamComplete = async () => {
    if (!exam || !user) return;

    setExamCompleted(true);
    setExamStarted(false);
    
    // Calculate score
    let correctCount = 0;
    exam.questions.forEach((question, index) => {
      if (selectedAnswers[index] === question.correctAnswer) {
        correctCount++;
      }
    });

    const percentage = Math.round((correctCount / exam.questions.length) * 100);
    const passed = percentage >= exam.passingScore;
    const timeSpent = (exam.duration * 60) - timeRemaining;

    const results = {
      score: correctCount,
      totalQuestions: exam.questions.length,
      percentage,
      passed,
      timeSpent,
      correctAnswers: correctCount
    };

    setExamResults(results);
    setShowResults(true);

    try {
      // Mark exam as completed in saved state first
      if (id && user) {
        const examState = {
          examId: id,
          userId: user.id,
          currentQuestion,
          selectedAnswers,
          markedForReview: Array.from(markedForReview),
          timeRemaining,
          examStarted: true,
          examPaused: false,
          examCompleted: true,
          completedAt: Date.now(),
          startedAt: Date.now()
        };
        const stateKey = `exam_state_${id}_${user.id}`;
        await AsyncStorage.setItem(stateKey, JSON.stringify(examState));
        console.log('Exam marked as completed in saved state');
      }
      
      // Save exam attempt to Firebase
      await FirestoreService.create('examAttempts', {
        examId: id,
        userId: user.id,
        answers: selectedAnswers,
        score: percentage,
        passed: passed,
        completedAt: new Date(),
        timeSpent: timeSpent
      });
      
      console.log('Exam attempt saved to Firebase successfully');
      
      // Record analytics for exam completion
      try {
        await SimpleAnalyticsService.recordPurchase(
          'exam',
          exam.id,
          exam.title,
          user.id,
          user.email,
          user.role,
          0 // Free exam completion
        );
        console.log('📊 Analytics: Exam completion recorded');
      } catch (error) {
        console.error('Error recording exam completion analytics:', error);
      }
      
      // Clear saved exam state since exam is completed
      await clearExamState();
      console.log('Exam state cleared after completion');
    } catch (error) {
      console.error('Error saving exam attempt:', error);
      // Still clear the state even if saving failed
      await clearExamState();
    }
  };

  const handleRetakeExam = () => {
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setMarkedForReview(new Set());
    setExamCompleted(false);
    setExamPaused(false);
    setShowResults(false);
    setExamResults(null);
    if (exam) {
      setTimeRemaining(exam.duration * 60);
    }
  };

  const handleQuestionSelect = (index: number) => {
    setCurrentQuestion(index);
  };

  const handleToggleMarkForReview = (index: number) => {
    setMarkedForReview(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const saveExamState = async () => {
    if (!id || !user) return;
    
    try {
      const examState = {
        examId: id,
        userId: user.id,
        currentQuestion,
        selectedAnswers,
        markedForReview: Array.from(markedForReview),
        timeRemaining,
        examStarted,
        examPaused,
        examCompleted: false,
        startedAt: Date.now()
      };
      
      const stateKey = `exam_state_${id}_${user.id}`;
      console.log('Saving exam state with key:', stateKey);
      console.log('Saving exam state:', {
        currentQuestion,
        answersCount: Object.keys(selectedAnswers).length,
        timeRemaining,
        examStarted,
        examPaused
      });
      
      await AsyncStorage.setItem(stateKey, JSON.stringify(examState));
      console.log('Exam state saved successfully');
    } catch (error) {
      console.error('Error saving exam state:', error);
    }
  };

  const loadExamState = async () => {
    if (!id || !user) {
      console.log('loadExamState: No id or user available');
      return false;
    }
    
    try {
      const stateKey = `exam_state_${id}_${user.id}`;
      console.log('loadExamState: Looking for state with key:', stateKey);
      
      const savedState = await AsyncStorage.getItem(stateKey);
      console.log('loadExamState: Raw saved state:', savedState ? 'Found' : 'Not found');
      
      if (savedState) {
        const state = JSON.parse(savedState);
        console.log('loadExamState: Parsed state:', {
          examId: state.examId,
          userId: state.userId,
          currentQuestion: state.currentQuestion,
          timeRemaining: state.timeRemaining,
          examStarted: state.examStarted,
          examPaused: state.examPaused
        });
        
        // Only load if it's the same exam and not completed
        if (state.examId === id && state.userId === user.id && !examCompleted && !state.examCompleted) {
          console.log('loadExamState: State validation passed, showing resume dialog');
          Alert.alert(
            "Resume Exam",
            `You have a saved exam progress. You were on question ${(state.currentQuestion || 0) + 1} with ${Math.floor((state.timeRemaining || 0) / 60)}:${String((state.timeRemaining || 0) % 60).padStart(2, '0')} remaining. Would you like to continue from where you left off?`,
            [
              {
                text: "Start Fresh",
                style: "destructive",
                onPress: async () => {
                  await clearExamState();
                  setCurrentQuestion(0);
                  setSelectedAnswers({});
                  setMarkedForReview(new Set());
                  setTimeRemaining(exam.duration * 60);
                  setExamStarted(false);
                  setExamPaused(false);
                }
              },
              {
                text: "Resume",
                style: "default",
                onPress: () => {
                  // Load the saved state
                  console.log('Resuming exam with state:', {
                    currentQuestion: state.currentQuestion,
                    answersCount: Object.keys(state.selectedAnswers || {}).length,
                    timeRemaining: state.timeRemaining,
                    markedForReview: state.markedForReview?.length || 0
                  });
                  
                  setCurrentQuestion(state.currentQuestion || 0);
                  setSelectedAnswers(state.selectedAnswers || {});
                  setMarkedForReview(new Set(state.markedForReview || []));
                  setTimeRemaining(state.timeRemaining);
                  setExamStarted(true);  // Resume the exam
                  setExamPaused(false);  // Don't start paused
                  
                  console.log('Exam state restored and resumed');
                }
              }
            ]
          );
          return true;
        } else {
          console.log('loadExamState: State validation failed:', {
            stateExamId: state.examId,
            currentExamId: id,
            stateUserId: state.userId,
            currentUserId: user.id,
            examCompleted: examCompleted
          });
        }
      } else {
        console.log('loadExamState: No saved state found');
      }
      return false;
    } catch (error) {
      console.error('Error loading exam state:', error);
      return false;
    }
  };

  const clearExamState = async () => {
    if (!id || !user) return;
    
    try {
      await AsyncStorage.removeItem(`exam_state_${id}_${user.id}`);
      console.log('Exam state cleared successfully');
    } catch (error) {
      console.error('Error clearing exam state:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const canCompleteExam = () => {
    if (!exam) return false;
    return currentQuestion === exam.questions.length - 1;
  };

  const getAnswerLetter = (index: number) => {
    return String.fromCharCode(65 + index); // A, B, C, D...
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading exam...</Text>
      </View>
    );
  }

  if (!exam) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Exam not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Results View
  if (showResults && examResults) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backIcon} onPress={() => router.push('/(tabs)/exams')}>
            <ArrowLeft size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Exam Results</Text>
        </View>

        <ScrollView style={styles.resultsContainer}>
          {/* Results Summary */}
          <View style={styles.resultsSummary}>
            <View style={styles.resultsHeader}>
              <Trophy size={48} color={examResults.passed ? '#10B981' : '#EF4444'} />
              <Text style={styles.examTitle}>{exam.title}</Text>
            </View>
            
            <View style={styles.scoreContainer}>
              <Text style={[styles.scoreText, { color: examResults.passed ? '#10B981' : '#EF4444' }]}>
                {examResults.percentage}%
              </Text>
              <Text style={styles.scoreLabel}>
                {examResults.correctAnswers} out of {examResults.totalQuestions} correct
              </Text>
              <View style={[styles.statusBadge, { backgroundColor: examResults.passed ? '#10B981' : '#EF4444' }]}>
                <Text style={styles.statusText}>
                  {examResults.passed ? 'PASSED' : 'FAILED'}
                </Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Clock size={20} color="#6B7280" />
                <Text style={styles.statText}>Time: {formatTime(examResults.timeSpent)}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statText}>Required: {exam.passingScore}%</Text>
              </View>
            </View>
          </View>

          {/* Individual Questions Review */}
          <View style={styles.questionsReview}>
            <Text style={styles.reviewTitle}>Question Review</Text>
            
            {exam.questions.map((question, index) => {
              const userAnswer = selectedAnswers[index];
              const correctAnswer = question.correctAnswer;
              const isCorrect = userAnswer === correctAnswer;
              
              return (
                <View key={index} style={styles.questionReview}>
                  <View style={styles.questionHeader}>
                    <Text style={styles.questionNumber}>Question {index + 1}</Text>
                    <View style={[styles.resultIndicator, { backgroundColor: isCorrect ? '#10B981' : '#EF4444' }]}>
                      {isCorrect ? (
                        <CheckCircle size={16} color="#FFFFFF" />
                      ) : (
                        <X size={16} color="#FFFFFF" />
                      )}
                    </View>
                  </View>
                  
                  <Text style={styles.questionText}>{question.text}</Text>
                  
                  {/* Question Image in Review */}
                  {question.image && (
                    <View style={styles.questionImageContainer}>
                      <Image source={{ uri: question.image }} style={styles.questionImageDisplay} />
                    </View>
                  )}
                  
                  <View style={styles.answersReview}>
                    {question.options.map((option, optionIndex) => {
                      const isUserAnswer = userAnswer === optionIndex;
                      const isCorrectAnswer = correctAnswer === optionIndex;
                      
                      let optionStyle = styles.reviewOption;
                      if (isCorrectAnswer) {
                        optionStyle = styles.correctOption;
                      } else if (isUserAnswer && !isCorrectAnswer) {
                        optionStyle = styles.wrongOption;
                      }
                      
                      return (
                        <View key={optionIndex} style={optionStyle}>
                          <View style={styles.optionContent}>
                            <Text style={styles.optionLabel}>
                              {getAnswerLetter(optionIndex)}.
                            </Text>
                            <Text style={styles.optionText}>{option}</Text>
                          </View>
                          <View style={styles.optionIndicators}>
                            {isCorrectAnswer && (
                              <View style={styles.correctIndicator}>
                                <CheckCircle size={16} color="#10B981" />
                                <Text style={styles.correctText}>Correct</Text>
                              </View>
                            )}
                            {isUserAnswer && (
                              <View style={styles.userIndicator}>
                                <Text style={styles.userText}>Your Answer</Text>
                              </View>
                            )}
                          </View>
                        </View>
                      );
                    })}
                  </View>
                  
                  {question.explanation && (
                    <View style={styles.explanationContainer}>
                      <Text style={styles.explanationTitle}>Explanation:</Text>
                      <Text style={styles.explanationText}>{question.explanation}</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.resultsActions}>
          <TouchableOpacity style={styles.retakeButton} onPress={handleRetakeExam}>
            <RotateCcw size={20} color="#2563EB" />
            <Text style={styles.retakeButtonText}>Retake Exam</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.homeButton} onPress={() => router.push('/(tabs)/exams')}>
            <Home size={20} color="#FFFFFF" />
            <Text style={styles.homeButtonText}>Back to Exams</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Exam Info Screen
  if (!examStarted && !examCompleted) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backIcon} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Exam</Text>
        </View>

        <View style={styles.examInfo}>
          <Text style={styles.examTitle}>{exam.title}</Text>
          <Text style={styles.examDescription}>{exam.description}</Text>
          <View style={styles.examDetails}>
            <View style={styles.detailItem}>
              <Clock size={20} color="#666" />
              <Text style={styles.detailText}>Duration: {exam.duration} minutes</Text>
            </View>
            <View style={styles.detailItem}>
              <CheckCircle size={20} color="#666" />
              <Text style={styles.detailText}>Questions: {exam.questions.length}</Text>
            </View>
            <View style={styles.detailItem}>
              <CheckCircle size={20} color="#666" />
              <Text style={styles.detailText}>Passing Score: {exam.passingScore}%</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.startButton} onPress={handleStartExam}>
            <Text style={styles.startButtonText}>Start Exam</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Exam Questions Screen
  const currentQ = exam.questions[currentQuestion];
  
  // Safety check for current question
  if (!currentQ) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Question not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backIcon} onPress={() => {
          if (!handleBackNavigation()) {
            router.back();
          }
        }}>
          <ArrowLeft size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Exam</Text>
      </View>

      {/* Question Number Box */}
      <QuestionNumberBox
        totalQuestions={exam.questions.length}
        currentQuestion={currentQuestion}
        selectedAnswers={selectedAnswers}
        markedForReview={markedForReview}
        onQuestionSelect={handleQuestionSelect}
        onToggleMarkForReview={handleToggleMarkForReview}
      />

      <View style={styles.examContainer}>
        <View style={styles.examHeader}>
          <View style={styles.leftSection}>
            <Text style={styles.questionCounter}>
              Question {currentQuestion + 1} of {exam.questions.length}
            </Text>
          </View>
          
          <View style={styles.centerSection}>
            <View style={styles.timerContainer}>
              <Clock size={16} color={examPaused ? "#999" : "#ff6b6b"} />
              <Text style={[styles.timer, examPaused && styles.timerPaused]}>
                {formatTime(timeRemaining)}
                {examPaused && " (Paused)"}
              </Text>
            </View>
          </View>

          <View style={styles.rightSection}>
            <TouchableOpacity
              style={[styles.pauseButton, examPaused && styles.pauseButtonActive]}
              onPress={examPaused ? handleResumeExam : handlePauseExam}
              activeOpacity={0.7}
            >
              {examPaused ? (
                <>
                  <Play size={16} color="#28a745" />
                  <Text style={[styles.pauseButtonText, { color: '#28a745' }]}>Resume</Text>
                </>
              ) : (
                <>
                  <Pause size={16} color="#007AFF" />
                  <Text style={styles.pauseButtonText}>Pause</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.questionContainer} showsVerticalScrollIndicator={false}>
          <Text style={styles.questionText}>{currentQ.text}</Text>
          
          {/* Question Image */}
          {currentQ.image && (
            <View style={styles.questionImageContainer}>
              <Image source={{ uri: currentQ.image }} style={styles.questionImageDisplay} />
            </View>
          )}
          
          {currentQ.options && currentQ.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.optionButton,
                selectedAnswers[currentQuestion] === index && styles.selectedOption
              ]}
              onPress={() => handleAnswerSelect(currentQuestion, index)}
              activeOpacity={0.7}
            >
              <View style={styles.optionContent}>
                <View style={styles.optionLetter}>
                  <Text style={[
                    styles.optionLetterText,
                    selectedAnswers[currentQuestion] === index && styles.selectedOptionLetterText
                  ]}>
                    {getAnswerLetter(index)}
                  </Text>
                </View>
                <Text style={[
                  styles.optionText,
                  selectedAnswers[currentQuestion] === index && styles.selectedOptionText
                ]}>
                  {option}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.navigationContainer}>
          <TouchableOpacity
            style={[styles.navButton, currentQuestion === 0 && styles.disabledButton]}
            onPress={handlePreviousQuestion}
            disabled={currentQuestion === 0}
            activeOpacity={0.7}
          >
            <Text style={[styles.navButtonText, currentQuestion === 0 && styles.disabledText]}>
              Previous
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.markReviewButton,
              markedForReview.has(currentQuestion) && styles.markReviewButtonActive
            ]}
            onPress={() => handleToggleMarkForReview(currentQuestion)}
            activeOpacity={0.7}
          >
            <Star 
              size={16} 
              color={markedForReview.has(currentQuestion) ? "#FFFFFF" : "#EF4444"} 
              fill={markedForReview.has(currentQuestion) ? "#FFFFFF" : "none"}
            />
            <Text style={[
              styles.markReviewButtonText,
              markedForReview.has(currentQuestion) && styles.markReviewButtonTextActive
            ]}>
              {markedForReview.has(currentQuestion) ? 'Marked' : 'Mark'}
            </Text>
          </TouchableOpacity>

          {canCompleteExam() ? (
            <TouchableOpacity 
              style={styles.completeButton} 
              onPress={handleExamComplete}
              activeOpacity={0.7}
            >
              <Text style={styles.completeButtonText}>Complete</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={styles.navButton} 
              onPress={handleNextQuestion}
              activeOpacity={0.7}
            >
              <Text style={styles.navButtonText}>Next</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Pause Overlay */}
      {examPaused && (
        <View style={styles.pauseOverlay}>
          <View style={styles.pauseModal}>
            <Pause size={48} color="#007AFF" />
            <Text style={styles.pauseTitle}>Exam Paused</Text>
            <Text style={styles.pauseSubtitle}>Click resume to continue</Text>
            <TouchableOpacity
              style={styles.resumeButton}
              onPress={handleResumeExam}
              activeOpacity={0.8}
            >
              <Play size={20} color="#FFFFFF" />
              <Text style={styles.resumeButtonText}>Resume Exam</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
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
  },
  backIcon: {
    marginRight: 16,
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
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  examInfo: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  examTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  examDescription: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 22,
  },
  examDetails: {
    marginBottom: 40,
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
    borderRadius: 8,
    alignSelf: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  examContainer: {
    flex: 1,
  },
  examHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    minHeight: 70,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 1001,
  },
  leftSection: {
    flex: 1,
    justifyContent: 'center',
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightSection: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: 60, // Add padding to prevent overlap with menu button
  },
  questionCounter: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  pauseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#f0f8ff',
    borderWidth: 1,
    borderColor: '#007AFF',
    gap: 4,
  },
  pauseButtonActive: {
    backgroundColor: '#f0fff4',
    borderColor: '#28a745',
  },
  pauseButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#007AFF',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timer: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ff6b6b',
    marginLeft: 4,
  },
  timerPaused: {
    color: '#999',
  },
  questionContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F9FAFB',
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 24,
    lineHeight: 26,
  },
  optionButton: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedOption: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionLetter: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  optionLetterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  selectedOptionLetterText: {
    color: '#FFFFFF',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
    lineHeight: 22,
  },
  selectedOptionText: {
    color: '#fff',
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    minHeight: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8,
  },
  navButton: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    flex: 0.25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  disabledButton: {
    opacity: 0.5,
    backgroundColor: '#F9FAFB',
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  disabledText: {
    color: '#9CA3AF',
  },
  completeButton: {
    backgroundColor: '#10B981',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    flex: 0.3,
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  completeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  markReviewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#EF4444',
    gap: 8,
    flex: 0.3,
  },
  markReviewButtonActive: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  markReviewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444',
  },
  markReviewButtonTextActive: {
    color: '#FFFFFF',
  },
  pauseOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1001,
  },
  pauseModal: {
    backgroundColor: '#fff',
    padding: 40,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    maxWidth: 320,
    width: '80%',
  },
  pauseTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  pauseSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  resumeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    gap: 8,
  },
  resumeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  
  // Results Styles
  resultsContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  resultsSummary: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultsHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  scoreText: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  scoreLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  questionsReview: {
    margin: 16,
    marginTop: 0,
  },
  reviewTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  questionReview: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  resultIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answersReview: {
    marginTop: 16,
  },
  reviewOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  correctOption: {
    backgroundColor: '#f0f9ff',
    borderColor: '#10B981',
    borderWidth: 2,
  },
  wrongOption: {
    backgroundColor: '#fef2f2',
    borderColor: '#EF4444',
    borderWidth: 2,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
    minWidth: 20,
  },
  optionIndicators: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  correctIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  correctText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '600',
  },
  userIndicator: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  userText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  explanationContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2563EB',
  },
  explanationTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  explanationText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  resultsActions: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 12,
  },
  retakeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f0f0',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  retakeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563EB',
  },
  homeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  homeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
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