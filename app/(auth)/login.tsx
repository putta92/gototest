import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import StudentWebModal from '@/components/StudentWebModal';
import { Mail, Lock, Eye, EyeOff, Phone } from 'lucide-react-native';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginMethod, setLoginMethod] = useState<'email' | 'google' | 'phone'>('email');
  const [showStudentModal, setShowStudentModal] = useState(false);
  const { signIn, signInWithGoogle, signInWithPhone } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    setLoading(true);
    try {
      if (loginMethod === 'email') {
        if (!email || !password) {
          Alert.alert('Error', 'Please fill in all fields');
          setLoading(false);
          return;
        }
        await signIn(email, password);
        router.replace('/(tabs)');
      } else if (loginMethod === 'google') {
        await signInWithGoogle();
        router.replace('/(tabs)');
      } else if (loginMethod === 'phone') {
        if (!phoneNumber) {
          Alert.alert('Error', 'Please enter phone number');
          setLoading(false);
          return;
        }
        
        if (!confirmationResult) {
          // Send verification code
          const result = await signInWithPhone(phoneNumber);
          if (result.confirmationResult) {
            setConfirmationResult(result.confirmationResult);
            Alert.alert('Success', 'Verification code sent to your phone');
          }
        } else {
          // Verify code
          if (!verificationCode) {
            Alert.alert('Error', 'Please enter verification code');
            setLoading(false);
            return;
          }
          
          try {
            const user = await (confirmationResult as any).confirm(verificationCode);
            router.replace('/(tabs)');
          } catch (error) {
            Alert.alert('Error', 'Invalid verification code');
            setLoading(false);
          }
        }
      }
    } catch (error: any) {
      console.error('Login error:', error);
      if (error.message.includes('Students can only access the mobile app')) {
        setShowStudentModal(true);
      } else {
        Alert.alert('Login Failed', error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const renderEmailLogin = () => (
    <>
      <View style={styles.inputContainer}>
        <Mail size={20} color="#6B7280" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
      </View>

      <View style={styles.inputContainer}>
        <Lock size={20} color="#6B7280" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          autoComplete="password"
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          onPress={() => setShowPassword(!showPassword)}
        >
          {showPassword ? (
            <EyeOff size={20} color="#6B7280" />
          ) : (
            <Eye size={20} color="#6B7280" />
          )}
        </TouchableOpacity>
      </View>
    </>
  );

  const renderPhoneLogin = () => (
    <>
      <View style={styles.inputContainer}>
        <Phone size={20} color="#6B7280" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          placeholder="Phone Number (+1234567890)"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
          autoComplete="tel"
        />
      </View>

      {confirmationResult && (
        <View style={styles.inputContainer}>
          <Lock size={20} color="#6B7280" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Verification Code"
            value={verificationCode}
            onChangeText={setVerificationCode}
            keyboardType="numeric"
            maxLength={6}
          />
        </View>
      )}
    </>
  );
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue your learning journey</Text>
        </View>

        {/* Login Method Selector */}
        <View style={styles.methodSelector}>
          <TouchableOpacity
            style={[styles.methodButton, loginMethod === 'email' && styles.methodButtonActive]}
            onPress={() => {
              setLoginMethod('email');
              setConfirmationResult(null);
            }}
          >
            <Mail size={16} color={loginMethod === 'email' ? '#FFFFFF' : '#6B7280'} />
            <Text style={[styles.methodButtonText, loginMethod === 'email' && styles.methodButtonTextActive]}>
              Email
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.methodButton, loginMethod === 'google' && styles.methodButtonActive]}
            onPress={() => {
              setLoginMethod('google');
              setConfirmationResult(null);
            }}
          >
            <Text style={[styles.methodButtonText, loginMethod === 'google' && styles.methodButtonTextActive]}>
              Google
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.methodButton, loginMethod === 'phone' && styles.methodButtonActive]}
            onPress={() => {
              setLoginMethod('phone');
              setConfirmationResult(null);
            }}
          >
            <Phone size={16} color={loginMethod === 'phone' ? '#FFFFFF' : '#6B7280'} />
            <Text style={[styles.methodButtonText, loginMethod === 'phone' && styles.methodButtonTextActive]}>
              Phone
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.form}>
          {loginMethod === 'email' && renderEmailLogin()}
          {loginMethod === 'phone' && renderPhoneLogin()}
          {loginMethod === 'google' && (
            <Text style={styles.googleInfo}>
              Click "Sign In" to continue with Google
            </Text>
          )}

          <TouchableOpacity
            style={[styles.loginButton, loading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.loginButtonText}>
              {loading 
                ? 'Signing In...' 
                : loginMethod === 'phone' && !confirmationResult 
                  ? 'Send Code'
                  : loginMethod === 'phone' && confirmationResult
                    ? 'Verify Code'
                    : 'Sign In'
              }
            </Text>
          </TouchableOpacity>

          <View style={styles.signupContainer}>
            <Text style={styles.signupText}>Don't have an account? </Text>
            <Link href="/(auth)/signup" asChild>
              <TouchableOpacity>
                <Text style={styles.signupLink}>Sign Up</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
        
      </ScrollView>
      
      <StudentWebModal 
        visible={showStudentModal} 
        onClose={() => setShowStudentModal(false)} 
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Inter-Bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
  },
  methodSelector: {
    flexDirection: 'row',
    marginBottom: 24,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  methodButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  methodButtonActive: {
    backgroundColor: '#2563EB',
  },
  methodButtonText: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
  },
  methodButtonTextActive: {
    color: '#FFFFFF',
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    backgroundColor: '#F9FAFB',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 56,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#1F2937',
  },
  eyeIcon: {
    padding: 4,
  },
  googleInfo: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
    fontStyle: 'italic',
  },
  loginButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  loginButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  signupText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  signupLink: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#2563EB',
  },
});