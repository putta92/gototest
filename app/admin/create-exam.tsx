import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Alert,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import {
  ArrowLeft,
  Plus,
  X,
  FileText,
  Download,
  BookOpen,
} from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageToggle from '@/components/LanguageToggle';
import BilingualFormField from '@/components/BilingualFormField';
import { ExamService } from '../../services/examService';
import { CategoryService } from '../../services/categoryService';

interface Question {
  id: string;
  text: string;
  image?: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  points: number;
}

interface ExamFormData {
  language: 'english' | 'tamil' | 'both';
  title: {
    english: string;
    tamil: string;
  };
  description: {
    english: string;
    tamil: string;
  };
  categoryId: string;
  duration: number;
  passingScore: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isPremium: boolean;
  isPaid: boolean;
  price: number;
  hasCountdown: boolean;
  countdownHours: number;
  isActive: boolean;
  allowPauseResume: boolean;
  questions: Question[];
}

interface CsvQuestion {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  points: number;
}

export default function CreateExam() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { currentLanguage, setCurrentLanguage } = useLanguage();
  
  const [saving, setSaving] = useState(false);
  const [csvUploadLoading, setCsvUploadLoading] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvPreview, setCsvPreview] = useState<CsvQuestion[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  
  const [examForm, setExamForm] = useState<ExamFormData>({
    language: 'english',
    title: { english: '', tamil: '' },
    description: { english: '', tamil: '' },
    categoryId: '',
    duration: 60,
    passingScore: 50,
    difficulty: 'beginner',
    isPremium: false,
    isPaid: false,
    price: 0,
    hasCountdown: false,
    countdownHours: 24,
    isActive: true,
    allowPauseResume: true,
    questions: [],
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const categoriesData = await CategoryService.getCategories();
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading categories:', error);
      showToast('Failed to load categories', 'error');
    }
  };

  const handleAddQuestion = () => {
    const newQuestion: Question = {
      id: Date.now().toString(),
      text: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      explanation: '',
      points: 1,
    };
    setExamForm(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion],
    }));
  };

  const handleRemoveQuestion = (questionId: string) => {
    setExamForm(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== questionId),
    }));
  };

  const handleQuestionChange = (questionId: string, field: keyof Question, value: any) => {
    setExamForm(prev => ({
      ...prev,
      questions: prev.questions.map(q =>
        q.id === questionId ? { ...q, [field]: value } : q
      ),
    }));
  };

  const handleOptionChange = (questionId: string, optionIndex: number, value: string) => {
    setExamForm(prev => ({
      ...prev,
      questions: prev.questions.map(q =>
        q.id === questionId
          ? {
              ...q,
              options: q.options.map((option, index) =>
                index === optionIndex ? value : option
              ),
            }
          : q
      ),
    }));
  };

  const downloadCsvTemplate = () => {
    const csvContent = `question,option1,option2,option3,option4,correctAnswer,explanation,points
"What is the capital of India?","Delhi","Mumbai","Kolkata","Chennai",0,"Delhi is the capital of India",1
"What is 2+2?","3","4","5","6",1,"2+2 equals 4",1`;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'exam_questions_template.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const handleCsvUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'text/csv',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      setCsvUploadLoading(true);
      const response = await fetch(result.assets[0].uri);
      const csvText = await response.text();
      const questions = parseCsvQuestions(csvText);
      setCsvPreview(questions);
      setShowCsvModal(true);
    } catch (error) {
      console.error('Error uploading CSV:', error);
      showToast('Failed to upload CSV file', 'error');
    } finally {
      setCsvUploadLoading(false);
    }
  };

  const parseCsvQuestions = (csvText: string): CsvQuestion[] => {
    const lines = csvText.split('\n').filter(line => line.trim());
    const questions: CsvQuestion[] = [];

    for (let i = 1; i < lines.length; i++) {
      const columns = lines[i].split(',').map(col => col.trim().replace(/"/g, ''));
      
      if (columns.length >= 8) {
        const question: CsvQuestion = {
          id: `csv_${i}`,
          text: columns[0],
          options: [columns[1], columns[2], columns[3], columns[4]],
          correctAnswer: parseInt(columns[5]) || 0,
          explanation: columns[6],
          points: parseInt(columns[7]) || 1,
        };
        questions.push(question);
      }
    }

    return questions;
  };

  const handleImportCsvQuestions = () => {
    setExamForm(prev => ({
      ...prev,
      questions: [...prev.questions, ...csvPreview],
    }));
    setShowCsvModal(false);
    setCsvPreview([]);
    showToast(`Imported ${csvPreview.length} questions successfully`, 'success');
  };

  const createExam = async () => {
    if (!examForm.title.english.trim() && !examForm.title.tamil.trim()) {
      showToast('Please enter exam title', 'error');
      return;
    }

    if (!examForm.categoryId) {
      showToast('Please select a category', 'error');
      return;
    }

    if (examForm.questions.length === 0) {
      showToast('Please add at least one question', 'error');
      return;
    }

    // Validate questions
    for (const question of examForm.questions) {
      if (!question.text.trim()) {
        showToast('Please fill in all question texts', 'error');
        return;
      }
      if (question.options.some(option => !option.trim())) {
        showToast('Please fill in all options', 'error');
        return;
      }
    }

    try {
      setSaving(true);
      
      const examData = {
        ...examForm,
        createdBy: user?.id || '',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await ExamService.createExam(examData);
      showToast('Exam created successfully!', 'success');
      router.back();
    } catch (error) {
      console.error('Error creating exam:', error);
      showToast('Failed to create exam', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#374151" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Create Exam</Text>
          <Text style={styles.subtitle}>Create new exam with questions</Text>
        </View>
        <LanguageToggle 
          selectedLanguage={currentLanguage}
          onLanguageChange={setCurrentLanguage}
        />
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Language Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Language Support</Text>
            <View style={styles.languageToggle}>
              <TouchableOpacity
                style={[
                  styles.languageButton,
                  examForm.language === 'english' && styles.languageButtonActive
                ]}
                onPress={() => setExamForm(prev => ({ ...prev, language: 'english' }))}
              >
                <Text style={[
                  styles.languageButtonText,
                  examForm.language === 'english' && styles.languageButtonTextActive
                ]}>
                  English
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.languageButton,
                  examForm.language === 'tamil' && styles.languageButtonActive
                ]}
                onPress={() => setExamForm(prev => ({ ...prev, language: 'tamil' }))}
              >
                <Text style={[
                  styles.languageButtonText,
                  examForm.language === 'tamil' && styles.languageButtonTextActive
                ]}>
                  Tamil
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.languageButton,
                  examForm.language === 'both' && styles.languageButtonActive
                ]}
                onPress={() => setExamForm(prev => ({ ...prev, language: 'both' }))}
              >
                <Text style={[
                  styles.languageButtonText,
                  examForm.language === 'both' && styles.languageButtonTextActive
                ]}>
                  Both
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Basic Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>
            
            <BilingualFormField
              label="Exam Title"
              value={examForm.title}
              onChange={(value) => setExamForm(prev => ({ ...prev, title: value }))}
              placeholder={{ english: 'Enter exam title in English', tamil: 'Enter exam title in Tamil' }}
            />

            <BilingualFormField
              label="Description"
              value={examForm.description}
              onChange={(value) => setExamForm(prev => ({ ...prev, description: value }))}
              placeholder={{ english: 'Enter exam description in English', tamil: 'Enter exam description in Tamil' }}
            />

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Category *</Text>
              <View style={styles.categoryContainer}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryButton,
                      examForm.categoryId === category.id && styles.categoryButtonActive
                    ]}
                    onPress={() => setExamForm(prev => ({ ...prev, categoryId: category.id }))}
                  >
                    <Text style={[
                      styles.categoryButtonText,
                      examForm.categoryId === category.id && styles.categoryButtonTextActive
                    ]}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Duration (minutes) *</Text>
                <TextInput
                  style={styles.input}
                  value={examForm.duration.toString()}
                  onChangeText={(text) => setExamForm(prev => ({ ...prev, duration: parseInt(text) || 60 }))}
                  placeholder="60"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Passing Score (%) *</Text>
                <TextInput
                  style={styles.input}
                  value={examForm.passingScore.toString()}
                  onChangeText={(text) => setExamForm(prev => ({ ...prev, passingScore: parseInt(text) || 50 }))}
                  placeholder="50"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Difficulty *</Text>
              <View style={styles.difficultyContainer}>
                {(['beginner', 'intermediate', 'advanced'] as const).map((level) => (
                  <TouchableOpacity
                    key={level}
                    style={[
                      styles.difficultyButton,
                      examForm.difficulty === level && styles.difficultyButtonActive
                    ]}
                    onPress={() => setExamForm(prev => ({ ...prev, difficulty: level }))}
                  >
                    <Text style={[
                      styles.difficultyButtonText,
                      examForm.difficulty === level && styles.difficultyButtonTextActive
                    ]}>
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Settings</Text>
            
            <View style={styles.switchContainer}>
              <TouchableOpacity
                style={[
                  styles.switch,
                  examForm.hasCountdown && styles.switchActive
                ]}
                onPress={() => setExamForm(prev => ({ ...prev, hasCountdown: !prev.hasCountdown }))}
              >
                <View style={[
                  styles.switchThumb,
                  examForm.hasCountdown && styles.switchThumbActive
                ]} />
              </TouchableOpacity>
              <Text style={styles.switchLabel}>Enable Countdown Timer</Text>
            </View>

            {examForm.hasCountdown && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Countdown Hours</Text>
                <TextInput
                  style={styles.input}
                  value={examForm.countdownHours.toString()}
                  onChangeText={(text) => setExamForm(prev => ({ ...prev, countdownHours: parseInt(text) || 24 }))}
                  placeholder="24"
                  keyboardType="numeric"
                />
              </View>
            )}

            <View style={styles.switchContainer}>
              <TouchableOpacity
                style={[
                  styles.switch,
                  examForm.isPremium && styles.switchActive
                ]}
                onPress={() => setExamForm(prev => ({ ...prev, isPremium: !prev.isPremium }))}
              >
                <View style={[
                  styles.switchThumb,
                  examForm.isPremium && styles.switchThumbActive
                ]} />
              </TouchableOpacity>
              <Text style={styles.switchLabel}>Premium Content</Text>
            </View>

            <View style={styles.switchContainer}>
              <TouchableOpacity
                style={[
                  styles.switch,
                  examForm.isPaid && styles.switchActive
                ]}
                onPress={() => setExamForm(prev => ({ ...prev, isPaid: !prev.isPaid }))}
              >
                <View style={[
                  styles.switchThumb,
                  examForm.isPaid && styles.switchThumbActive
                ]} />
              </TouchableOpacity>
              <Text style={styles.switchLabel}>Paid Content</Text>
            </View>

            {examForm.isPaid && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Price (₹)</Text>
                <TextInput
                  style={styles.input}
                  value={examForm.price.toString()}
                  onChangeText={(text) => setExamForm(prev => ({ ...prev, price: parseFloat(text) || 0 }))}
                  placeholder="Enter price"
                  keyboardType="numeric"
                />
              </View>
            )}

            <View style={styles.switchContainer}>
              <TouchableOpacity
                style={[
                  styles.switch,
                  examForm.isActive && styles.switchActive
                ]}
                onPress={() => setExamForm(prev => ({ ...prev, isActive: !prev.isActive }))}
              >
                <View style={[
                  styles.switchThumb,
                  examForm.isActive && styles.switchThumbActive
                ]} />
              </TouchableOpacity>
              <Text style={styles.switchLabel}>Active</Text>
            </View>
          </View>

          {/* Questions */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Questions ({examForm.questions.length})</Text>
              <View style={styles.questionActions}>
                <TouchableOpacity style={styles.downloadTemplateButton} onPress={downloadCsvTemplate}>
                  <Download size={16} color="#6B7280" />
                  <Text style={styles.downloadTemplateButtonText}>Template</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.csvUploadButton, csvUploadLoading && styles.csvUploadButtonDisabled]} 
                  onPress={handleCsvUpload}
                  disabled={csvUploadLoading}
                >
                  <FileText size={16} color="#FFFFFF" />
                  <Text style={styles.csvUploadButtonText}>
                    {csvUploadLoading ? 'Uploading...' : 'CSV Upload'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.addQuestionButton} onPress={handleAddQuestion}>
                  <Plus size={20} color="#FFFFFF" />
                  <Text style={styles.addQuestionButtonText}>Add Question</Text>
                </TouchableOpacity>
              </View>
            </View>

            {examForm.questions.map((question, index) => (
              <View key={question.id} style={styles.questionCard}>
                <View style={styles.questionHeader}>
                  <Text style={styles.questionNumber}>Question {index + 1}</Text>
                  <TouchableOpacity
                    style={styles.removeQuestionButton}
                    onPress={() => handleRemoveQuestion(question.id)}
                  >
                    <X size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Question Text *</Text>
                  <TextInput
                    style={[styles.input, styles.questionInput]}
                    value={question.text}
                    onChangeText={(text) => handleQuestionChange(question.id, 'text', text)}
                    placeholder="Enter your question here..."
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Options *</Text>
                  {question.options.map((option, optionIndex) => (
                    <View key={optionIndex} style={styles.optionContainer}>
                      <View style={styles.optionHeader}>
                        <Text style={styles.optionLabel}>Option {String.fromCharCode(65 + optionIndex)}</Text>
                        <TouchableOpacity
                          style={[
                            styles.correctAnswerButton,
                            question.correctAnswer === optionIndex && styles.correctAnswerButtonActive
                          ]}
                          onPress={() => handleQuestionChange(question.id, 'correctAnswer', optionIndex)}
                        >
                          <Text style={[
                            styles.correctAnswerButtonText,
                            question.correctAnswer === optionIndex && styles.correctAnswerButtonTextActive
                          ]}>
                            {question.correctAnswer === optionIndex ? 'Correct' : 'Mark Correct'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                      <TextInput
                        style={styles.input}
                        value={option}
                        onChangeText={(text) => handleOptionChange(question.id, optionIndex, text)}
                        placeholder={`Enter option ${String.fromCharCode(65 + optionIndex)}`}
                      />
                    </View>
                  ))}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Explanation</Text>
                  <TextInput
                    style={[styles.input, styles.explanationInput]}
                    value={question.explanation || ''}
                    onChangeText={(text) => handleQuestionChange(question.id, 'explanation', text)}
                    placeholder="Explain why this is the correct answer..."
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.questionFooter}>
                  <View style={styles.pointsContainer}>
                    <Text style={styles.label}>Points</Text>
                    <TextInput
                      style={styles.pointsInput}
                      value={question.points.toString()}
                      onChangeText={(text) => handleQuestionChange(question.id, 'points', parseInt(text) || 1)}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.imageUrlContainer}>
                    <Text style={styles.label}>Image URL (optional)</Text>
                    <TextInput
                      style={styles.input}
                      value={question.image || ''}
                      onChangeText={(text) => handleQuestionChange(question.id, 'image', text)}
                      placeholder="https://example.com/image.jpg"
                    />
                  </View>
                </View>
              </View>
            ))}

            {examForm.questions.length === 0 && (
              <View style={styles.emptyQuestions}>
                <BookOpen size={48} color="#D1D5DB" />
                <Text style={styles.emptyQuestionsText}>No questions added yet</Text>
                <Text style={styles.emptyQuestionsSubtext}>
                  Add questions manually or upload a CSV file
                </Text>
              </View>
            )}
          </View>

          {/* Create Button */}
          <View style={styles.createButtonContainer}>
            <TouchableOpacity
              style={[styles.createButton, saving && styles.createButtonDisabled]}
              onPress={createExam}
              disabled={saving}
            >
              {saving ? (
                <Text style={styles.createButtonText}>Creating...</Text>
              ) : (
                <Text style={styles.createButtonText}>Create Exam</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* CSV Preview Modal */}
      {showCsvModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>CSV Questions Preview ({csvPreview.length} questions)</Text>
              <TouchableOpacity onPress={() => setShowCsvModal(false)}>
                <X size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalContent}>
              <Text style={styles.csvPreviewText}>
                Review the questions below before importing. Invalid questions will be skipped.
              </Text>
              {csvPreview.map((question, index) => (
                <View key={question.id} style={styles.csvQuestionCard}>
                  <Text style={styles.csvQuestionTitle}>Question {index + 1}</Text>
                  <Text style={styles.csvQuestionText}>{question.text}</Text>
                  <View style={styles.csvOptionsContainer}>
                    {question.options.map((option, optionIndex) => (
                      <View key={optionIndex} style={styles.csvOptionContainer}>
                        <Text style={[
                          styles.csvOptionText,
                          question.correctAnswer === optionIndex && styles.csvCorrectOption
                        ]}>
                          {String.fromCharCode(65 + optionIndex)}. {option}
                          {question.correctAnswer === optionIndex && ' ✓'}
                        </Text>
                      </View>
                    ))}
                  </View>
                  {question.explanation && (
                    <Text style={styles.csvExplanation}>Explanation: {question.explanation}</Text>
                  )}
                  <Text style={styles.csvPoints}>Points: {question.points}</Text>
                </View>
              ))}
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowCsvModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleImportCsvQuestions}
              >
                <Text style={styles.saveButtonText}>Import {csvPreview.length} Questions</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1f2937',
    backgroundColor: '#ffffff',
  },
  questionInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  explanationInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  languageToggle: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 4,
  },
  languageButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  languageButtonActive: {
    backgroundColor: '#3b82f6',
  },
  languageButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  languageButtonTextActive: {
    color: '#ffffff',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
  },
  categoryButtonActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  categoryButtonTextActive: {
    color: '#ffffff',
  },
  difficultyContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  difficultyButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  difficultyButtonActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  difficultyButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  difficultyButtonTextActive: {
    color: '#ffffff',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  switch: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#d1d5db',
    padding: 2,
    marginRight: 12,
  },
  switchActive: {
    backgroundColor: '#3b82f6',
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ffffff',
  },
  switchThumbActive: {
    transform: [{ translateX: 22 }],
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
  },
  questionActions: {
    flexDirection: 'row',
    gap: 8,
  },
  downloadTemplateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
  },
  downloadTemplateButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
    marginLeft: 4,
  },
  csvUploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#3b82f6',
  },
  csvUploadButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  csvUploadButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#ffffff',
    marginLeft: 4,
  },
  addQuestionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#10b981',
  },
  addQuestionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#ffffff',
    marginLeft: 4,
  },
  questionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  questionNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  removeQuestionButton: {
    padding: 4,
  },
  optionContainer: {
    marginBottom: 12,
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  correctAnswerButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
  },
  correctAnswerButtonActive: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  correctAnswerButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6b7280',
  },
  correctAnswerButtonTextActive: {
    color: '#ffffff',
  },
  questionFooter: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  pointsContainer: {
    flex: 1,
  },
  pointsInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1f2937',
    backgroundColor: '#ffffff',
  },
  imageUrlContainer: {
    flex: 2,
  },
  emptyQuestions: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyQuestionsText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
    marginTop: 12,
  },
  emptyQuestionsSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 4,
    textAlign: 'center',
  },
  createButtonContainer: {
    marginTop: 24,
    marginBottom: 32,
  },
  createButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  createButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    margin: 20,
    maxHeight: '80%',
    width: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  modalContent: {
    maxHeight: 400,
    padding: 16,
  },
  csvPreviewText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
    textAlign: 'center',
  },
  csvQuestionCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  csvQuestionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  csvQuestionText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
  },
  csvOptionsContainer: {
    marginBottom: 8,
  },
  csvOptionContainer: {
    marginBottom: 4,
  },
  csvOptionText: {
    fontSize: 14,
    color: '#374151',
  },
  csvCorrectOption: {
    color: '#10b981',
    fontWeight: '600',
  },
  csvExplanation: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
    marginBottom: 4,
  },
  csvPoints: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },
});