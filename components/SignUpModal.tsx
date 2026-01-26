import { useState } from "react";
import { StyleSheet, Text, View, TextInput, Pressable, Modal, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { authAPI } from "@/utils/api";
import { useSubscription } from "@/hooks/useSubscription";
import { Ionicons } from "@expo/vector-icons";

interface SignUpModalProps {
  visible: boolean;
  onClose: () => void;
  isProcessing: boolean;
  onLoginSuccess?: () => void;
}

export default function SignUpModal({ visible, onClose, isProcessing, onLoginSuccess }: SignUpModalProps) {
  const { login } = useSubscription();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthProcessing, setIsAuthProcessing] = useState(false);

  const handleClose = () => {
    setError('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    onClose();
  };

  const handleLoginSignup = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsAuthProcessing(true);
    setError('');

    try {
      if (isLoginMode) {
        await authAPI.login(email, password);
        await login(email);
        handleClose();
        if (onLoginSuccess) {
          onLoginSuccess();
        }
      } else {
        await authAPI.signup(email, password);
        setIsLoginMode(true);
        setPassword('');
        setError('');
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      setError(error.message || 'Failed to authenticate. Please try again.');
    } finally {
      setIsAuthProcessing(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable style={styles.backdrop} onPress={handleClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <Pressable onPress={(e) => e.stopPropagation()} style={styles.modalContent}>
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <Pressable onPress={handleClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </Pressable>

              <Text style={styles.title}>Sign Up / Login</Text>
              <Text style={styles.subtitle}>Unlock World Cup History</Text>

              <View style={styles.toggleContainer}>
                <Pressable
                  onPress={() => {
                    setIsLoginMode(false);
                    setError('');
                  }}
                  style={[
                    styles.toggleButton,
                    !isLoginMode && styles.toggleButtonActive
                  ]}
                >
                  <Text style={[
                    styles.toggleButtonText,
                    !isLoginMode && styles.toggleButtonTextActive
                  ]}>
                    Sign Up
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setIsLoginMode(true);
                    setError('');
                  }}
                  style={[
                    styles.toggleButton,
                    isLoginMode && styles.toggleButtonActive
                  ]}
                >
                  <Text style={[
                    styles.toggleButtonText,
                    isLoginMode && styles.toggleButtonTextActive
                  ]}>
                    Login
                  </Text>
                </Pressable>
              </View>

              {error && (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <View style={styles.inputContainer}>
                <TextInput
                  style={[
                    styles.input,
                    emailFocused && styles.inputFocused
                  ]}
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    setError('');
                  }}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  placeholder="Email address"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />

                <View style={styles.passwordContainer}>
                  <TextInput
                    style={[
                      styles.input,
                      passwordFocused && styles.inputFocused
                    ]}
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      setError('');
                    }}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={() => setPasswordFocused(false)}
                    placeholder="Password"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete={isLoginMode ? "password" : "new-password"}
                  />
                  <Pressable
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeButton}
                  >
                    <Ionicons
                      name={showPassword ? "eye-off" : "eye"}
                      size={20}
                      color="#6B7280"
                    />
                  </Pressable>
                </View>

                <Pressable
                  onPress={handleLoginSignup}
                  disabled={!email.trim() || !password.trim() || isAuthProcessing || isProcessing}
                  style={[
                    styles.submitButton,
                    (!email.trim() || !password.trim() || isAuthProcessing || isProcessing) && styles.submitButtonDisabled
                  ]}
                >
                  <Text style={styles.submitButtonText}>
                    {isAuthProcessing ? 'Processing...' : (isLoginMode ? 'Login' : 'Sign Up')}
                  </Text>
                </Pressable>

                <Text style={styles.termsText}>
                  By signing up, you agree to our Terms of Service
                </Text>
              </View>
            </ScrollView>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    maxHeight: '90%',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
    marginTop: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#DC143C',
    marginBottom: 24,
    textAlign: 'center',
    fontWeight: '600',
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 4,
    marginBottom: 16,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  toggleButtonActive: {
    backgroundColor: '#DC143C',
  },
  toggleButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    textAlign: 'center',
  },
  toggleButtonTextActive: {
    color: '#FFFFFF',
  },
  errorContainer: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#DC2626',
    textAlign: 'center',
  },
  inputContainer: {
    gap: 16,
  },
  input: {
    width: '100%',
    borderWidth: 2,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    color: '#000000',
    borderColor: '#E5E7EB',
  },
  inputFocused: {
    borderColor: '#DC143C',
  },
  passwordContainer: {
    position: 'relative',
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: [{ translateY: -10 }],
    padding: 4,
  },
  submitButton: {
    width: '100%',
    borderRadius: 8,
    padding: 16,
    backgroundColor: '#DC143C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#D1D5DB',
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  termsText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 16,
  },
});
