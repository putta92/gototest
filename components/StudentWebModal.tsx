import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Linking,
} from 'react-native';
import { Download, Smartphone, X } from 'lucide-react-native';

interface StudentWebModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function StudentWebModal({ visible, onClose }: StudentWebModalProps) {
  const openAppStore = () => {
    // Replace with actual app store links
    const url = 'https://apps.apple.com/app/gotoexam';
    Linking.openURL(url);
  };

  const openPlayStore = () => {
    // Replace with actual play store link
    const url = 'https://play.google.com/store/apps/details?id=com.gotoexam';
    Linking.openURL(url);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <X size={24} color="#6B7280" />
          </TouchableOpacity>
          
          <View style={styles.iconContainer}>
            <Smartphone size={48} color="#2563EB" />
          </View>
          
          <Text style={styles.title}>Mobile App Required</Text>
          <Text style={styles.description}>
            Please download our mobile app for the best learning experience. 
            Students can only access exams and content through the mobile application.
          </Text>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.storeButton} onPress={openAppStore}>
              <Download size={20} color="#FFFFFF" />
              <Text style={styles.buttonText}>Download for iOS</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.storeButton} onPress={openPlayStore}>
              <Download size={20} color="#FFFFFF" />
              <Text style={styles.buttonText}>Download for Android</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.footerText}>
            Available on App Store and Google Play
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    maxWidth: 400,
    width: '100%',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 8,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#EBF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
    marginBottom: 16,
  },
  storeButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  footerText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    textAlign: 'center',
  },
});