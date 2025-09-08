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
  Image,
} from 'react-native';
import { router } from 'expo-router';
import {
  ArrowLeft,
  Plus,
  X,
  Upload,
  Image as ImageIcon,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageToggle from '@/components/LanguageToggle';
import BilingualFormField from '@/components/BilingualFormField';
import { NotesService } from '@/services/notesService';
import { CategoryService } from '@/services/categoryService';

interface NotesImage {
  fileName: string;
  downloadURL: string;
  order: number;
}

interface NotesFormData {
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
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isPremium: boolean;
  isPaid: boolean;
  price: number;
  isActive: boolean;
  images: NotesImage[];
}

export default function CreateNotes() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { currentLanguage, setCurrentLanguage } = useLanguage();
  
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [categories, setCategories] = useState<any[]>([]);
  
  const [notesForm, setNotesForm] = useState<NotesFormData>({
    language: 'english',
    title: { english: '', tamil: '' },
    description: { english: '', tamil: '' },
    categoryId: '',
    difficulty: 'beginner',
    isPremium: false,
    isPaid: false,
    price: 0,
    isActive: true,
    images: [],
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

  const pickImages = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets) {
        setUploading(true);
        const newImages: NotesImage[] = [];
        
        for (let i = 0; i < result.assets.length; i++) {
          const asset = result.assets[i];
          const fileName = `notes_${Date.now()}_${i}.jpg`;
          const downloadURL = asset.uri; // In a real app, you'd upload to Firebase Storage
          
          newImages.push({
            fileName,
            downloadURL,
            order: notesForm.images.length + i,
          });
        }
        
        setNotesForm(prev => ({
          ...prev,
          images: [...prev.images, ...newImages],
        }));
        
        showToast(`${newImages.length} images added successfully`, 'success');
      }
    } catch (error) {
      console.error('Error picking images:', error);
      showToast('Failed to pick images', 'error');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setNotesForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const reorderImages = (fromIndex: number, toIndex: number) => {
    setNotesForm(prev => {
      const newImages = [...prev.images];
      const [movedImage] = newImages.splice(fromIndex, 1);
      newImages.splice(toIndex, 0, movedImage);
      
      // Update order numbers
      const updatedImages = newImages.map((image, index) => ({
        ...image,
        order: index,
      }));
      
      return {
        ...prev,
        images: updatedImages,
      };
    });
  };

  const autoArrangeByFilename = () => {
    setNotesForm(prev => {
      const sortedImages = [...prev.images].sort((a, b) => 
        a.fileName.localeCompare(b.fileName)
      );
      
      const updatedImages = sortedImages.map((image, index) => ({
        ...image,
        order: index,
      }));
      
      return {
        ...prev,
        images: updatedImages,
      };
    });
    
    showToast('Images arranged by filename', 'success');
  };

  const pasteFromClipboard = async () => {
    try {
      if (Platform.OS === 'web') {
        const clipboardItems = await navigator.clipboard.read();
        const imageItems = clipboardItems.filter(item => 
          item.types.some(type => type.startsWith('image/'))
        );
        
        if (imageItems.length === 0) {
          showToast('No images found in clipboard', 'info');
          return;
        }
        
        setUploading(true);
        const newImages: NotesImage[] = [];
        
        for (let i = 0; i < imageItems.length; i++) {
          const imageType = imageItems[i].types.find(type => type.startsWith('image/'));
          if (imageType) {
            const blob = await imageItems[i].getType(imageType);
            const fileName = `notes_${Date.now()}_${i}.${imageType.split('/')[1]}`;
            const downloadURL = URL.createObjectURL(blob);
            
            newImages.push({
              fileName,
              downloadURL,
              order: notesForm.images.length + i,
            });
          }
        }
        
        setNotesForm(prev => ({
          ...prev,
          images: [...prev.images, ...newImages],
        }));
        
        showToast(`${newImages.length} images pasted from clipboard`, 'success');
      } else {
        showToast('Clipboard paste is only available on web', 'info');
      }
    } catch (error) {
      console.error('Error pasting from clipboard:', error);
      showToast('Failed to paste from clipboard', 'error');
    } finally {
      setUploading(false);
    }
  };

  const createNotes = async () => {
    if (!notesForm.title.english.trim() && !notesForm.title.tamil.trim()) {
      showToast('Please enter notes title', 'error');
      return;
    }

    if (!notesForm.categoryId) {
      showToast('Please select a category', 'error');
      return;
    }

    if (notesForm.images.length === 0) {
      showToast('Please add at least one image', 'error');
      return;
    }

    try {
      setSaving(true);
      
      const notesData = {
        ...notesForm,
        createdBy: user?.id || '',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await NotesService.createNotes(notesData);
      showToast('Notes created successfully!', 'success');
      router.back();
    } catch (error) {
      console.error('Error creating notes:', error);
      showToast('Failed to create notes', 'error');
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
          <Text style={styles.title}>Create Notes</Text>
          <Text style={styles.subtitle}>Create new notes with images</Text>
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
                  notesForm.language === 'english' && styles.languageButtonActive
                ]}
                onPress={() => setNotesForm(prev => ({ ...prev, language: 'english' }))}
              >
                <Text style={[
                  styles.languageButtonText,
                  notesForm.language === 'english' && styles.languageButtonTextActive
                ]}>
                  English
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.languageButton,
                  notesForm.language === 'tamil' && styles.languageButtonActive
                ]}
                onPress={() => setNotesForm(prev => ({ ...prev, language: 'tamil' }))}
              >
                <Text style={[
                  styles.languageButtonText,
                  notesForm.language === 'tamil' && styles.languageButtonTextActive
                ]}>
                  Tamil
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.languageButton,
                  notesForm.language === 'both' && styles.languageButtonActive
                ]}
                onPress={() => setNotesForm(prev => ({ ...prev, language: 'both' }))}
              >
                <Text style={[
                  styles.languageButtonText,
                  notesForm.language === 'both' && styles.languageButtonTextActive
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
              label="Notes Title"
              value={notesForm.title}
              onChange={(value) => setNotesForm(prev => ({ ...prev, title: value }))}
              placeholder={{ english: 'Enter notes title in English', tamil: 'Enter notes title in Tamil' }}
            />

            <BilingualFormField
              label="Description"
              value={notesForm.description}
              onChange={(value) => setNotesForm(prev => ({ ...prev, description: value }))}
              placeholder={{ english: 'Enter notes description in English', tamil: 'Enter notes description in Tamil' }}
            />

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Category *</Text>
              <View style={styles.categoryContainer}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryButton,
                      notesForm.categoryId === category.id && styles.categoryButtonActive
                    ]}
                    onPress={() => setNotesForm(prev => ({ ...prev, categoryId: category.id }))}
                  >
                    <Text style={[
                      styles.categoryButtonText,
                      notesForm.categoryId === category.id && styles.categoryButtonTextActive
                    ]}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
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
                      notesForm.difficulty === level && styles.difficultyButtonActive
                    ]}
                    onPress={() => setNotesForm(prev => ({ ...prev, difficulty: level }))}
                  >
                    <Text style={[
                      styles.difficultyButtonText,
                      notesForm.difficulty === level && styles.difficultyButtonTextActive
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
                  notesForm.isPremium && styles.switchActive
                ]}
                onPress={() => setNotesForm(prev => ({ ...prev, isPremium: !prev.isPremium }))}
              >
                <View style={[
                  styles.switchThumb,
                  notesForm.isPremium && styles.switchThumbActive
                ]} />
              </TouchableOpacity>
              <Text style={styles.switchLabel}>Premium Content</Text>
            </View>

            <View style={styles.switchContainer}>
              <TouchableOpacity
                style={[
                  styles.switch,
                  notesForm.isPaid && styles.switchActive
                ]}
                onPress={() => setNotesForm(prev => ({ ...prev, isPaid: !prev.isPaid }))}
              >
                <View style={[
                  styles.switchThumb,
                  notesForm.isPaid && styles.switchThumbActive
                ]} />
              </TouchableOpacity>
              <Text style={styles.switchLabel}>Paid Content</Text>
            </View>

            {notesForm.isPaid && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Price (₹)</Text>
                <TextInput
                  style={styles.input}
                  value={notesForm.price.toString()}
                  onChangeText={(text) => setNotesForm(prev => ({ ...prev, price: parseFloat(text) || 0 }))}
                  placeholder="Enter price"
                  keyboardType="numeric"
                />
              </View>
            )}

            <View style={styles.switchContainer}>
              <TouchableOpacity
                style={[
                  styles.switch,
                  notesForm.isActive && styles.switchActive
                ]}
                onPress={() => setNotesForm(prev => ({ ...prev, isActive: !prev.isActive }))}
              >
                <View style={[
                  styles.switchThumb,
                  notesForm.isActive && styles.switchThumbActive
                ]} />
              </TouchableOpacity>
              <Text style={styles.switchLabel}>Active</Text>
            </View>
          </View>

          {/* Images */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Images ({notesForm.images.length})</Text>
              <View style={styles.imageActions}>
                <TouchableOpacity style={styles.pasteButton} onPress={pasteFromClipboard}>
                  <Upload size={16} color="#6B7280" />
                  <Text style={styles.pasteButtonText}>Paste</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.arrangeButton} onPress={autoArrangeByFilename}>
                  <ImageIcon size={16} color="#6B7280" />
                  <Text style={styles.arrangeButtonText}>Auto Arrange</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.uploadButton, uploading && styles.uploadButtonDisabled]} 
                  onPress={pickImages}
                  disabled={uploading}
                >
                  <Plus size={20} color="#FFFFFF" />
                  <Text style={styles.uploadButtonText}>
                    {uploading ? 'Uploading...' : 'Add Images'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {notesForm.images.length > 0 && (
              <View style={styles.imagesContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesScroll}>
                  {notesForm.images.map((image, index) => (
                    <View key={index} style={styles.imageItem}>
                      <Image source={{ uri: image.downloadURL }} style={styles.imageThumbnail} />
                      <View style={styles.imageOverlay}>
                        <TouchableOpacity
                          style={styles.previewButton}
                          onPress={() => {
                            setCurrentImageIndex(index);
                            setShowImagePreview(true);
                          }}
                        >
                          <Eye size={16} color="#FFFFFF" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.removeButton}
                          onPress={() => removeImage(index)}
                        >
                          <X size={16} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.imageOrder}>{index + 1}</Text>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}

            {notesForm.images.length === 0 && (
              <View style={styles.emptyImages}>
                <ImageIcon size={48} color="#D1D5DB" />
                <Text style={styles.emptyImagesText}>No images added yet</Text>
                <Text style={styles.emptyImagesSubtext}>
                  Add images by clicking the button above or paste from clipboard
                </Text>
              </View>
            )}
          </View>

          {/* Create Button */}
          <View style={styles.createButtonContainer}>
            <TouchableOpacity
              style={[styles.createButton, saving && styles.createButtonDisabled]}
              onPress={createNotes}
              disabled={saving}
            >
              {saving ? (
                <Text style={styles.createButtonText}>Creating...</Text>
              ) : (
                <Text style={styles.createButtonText}>Create Notes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Image Preview Modal */}
      {showImagePreview && notesForm.images.length > 0 && (
        <View style={styles.previewModalOverlay}>
          <View style={styles.previewModalContainer}>
            <View style={styles.previewModalHeader}>
              <Text style={styles.previewModalTitle}>
                Image {currentImageIndex + 1} of {notesForm.images.length}
              </Text>
              <TouchableOpacity onPress={() => setShowImagePreview(false)}>
                <X size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.previewModalContent}>
              <ScrollView 
                horizontal 
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(event) => {
                  const index = Math.round(event.nativeEvent.contentOffset.x / event.nativeEvent.layoutMeasurement.width);
                  setCurrentImageIndex(index);
                }}
                style={styles.previewScrollView}
              >
                {notesForm.images.map((image, index) => (
                  <View key={index} style={styles.previewImageContainer}>
                    <Image source={{ uri: image.downloadURL }} style={styles.previewImage} />
                  </View>
                ))}
              </ScrollView>
              
              <View style={styles.previewNavigation}>
                <TouchableOpacity
                  style={[styles.navButton, currentImageIndex === 0 && styles.navButtonDisabled]}
                  onPress={() => setCurrentImageIndex(Math.max(0, currentImageIndex - 1))}
                  disabled={currentImageIndex === 0}
                >
                  <ChevronLeft size={24} color={currentImageIndex === 0 ? "#9CA3AF" : "#374151"} />
                </TouchableOpacity>
                
                <View style={styles.previewDots}>
                  {notesForm.images.map((_, index) => (
                    <View
                      key={index}
                      style={[
                        styles.previewDot,
                        index === currentImageIndex && styles.previewDotActive
                      ]}
                    />
                  ))}
                </View>
                
                <TouchableOpacity
                  style={[styles.navButton, currentImageIndex === notesForm.images.length - 1 && styles.navButtonDisabled]}
                  onPress={() => setCurrentImageIndex(Math.min(notesForm.images.length - 1, currentImageIndex + 1))}
                  disabled={currentImageIndex === notesForm.images.length - 1}
                >
                  <ChevronRight size={24} color={currentImageIndex === notesForm.images.length - 1 ? "#9CA3AF" : "#374151"} />
                </TouchableOpacity>
              </View>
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
  imageActions: {
    flexDirection: 'row',
    gap: 8,
  },
  pasteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
  },
  pasteButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
    marginLeft: 4,
  },
  arrangeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
  },
  arrangeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
    marginLeft: 4,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#10b981',
  },
  uploadButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  uploadButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#ffffff',
    marginLeft: 4,
  },
  imagesContainer: {
    marginBottom: 16,
  },
  imagesScroll: {
    flexDirection: 'row',
  },
  imageItem: {
    marginRight: 12,
    position: 'relative',
  },
  imageThumbnail: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 4,
  },
  previewButton: {
    padding: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
  },
  removeButton: {
    padding: 4,
    backgroundColor: 'rgba(239, 68, 68, 0.8)',
    borderRadius: 4,
  },
  imageOrder: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#3b82f6',
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    textAlign: 'center',
  },
  emptyImages: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyImagesText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
    marginTop: 12,
  },
  emptyImagesSubtext: {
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
  previewModalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  previewModalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    margin: 20,
    maxHeight: '90%',
    width: '90%',
  },
  previewModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  previewModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  previewModalContent: {
    padding: 16,
  },
  previewScrollView: {
    height: 400,
  },
  previewImageContainer: {
    width: 300,
    height: 400,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  previewNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  navButton: {
    padding: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  navButtonDisabled: {
    backgroundColor: '#f9fafb',
  },
  previewDots: {
    flexDirection: 'row',
    gap: 8,
    maxWidth: 200,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  previewDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D1D5DB',
  },
  previewDotActive: {
    backgroundColor: '#3B82F6',
  },
});