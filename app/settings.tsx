import { useState, useEffect } from "react";
import { StyleSheet, Text, View, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useSubscription } from "@/hooks/useSubscription";
import { authAPI } from "@/utils/api";
import { SubscriptionTier } from "@/hooks/useSubscription";
import SubscribeModal from "@/components/SubscribeModal";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";
import { Dimensions } from "react-native";

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

const TIER_DISPLAY_NAMES: Record<SubscriptionTier, string> = {
  free: 'Free',
  basic: 'Basic',
  standard: 'Standard',
  premium: 'Premium',
};

export default function SettingsPage() {
  const router = useRouter();
  const { subscriptionTier, isLoggedIn, logout, checkSubscription } = useSubscription();
  const [userEmail, setUserEmail] = useState('');
  const [loading, setLoading] = useState(true);

  // Email update
  const [newEmail, setNewEmail] = useState('');
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [emailFocused, setEmailFocused] = useState(false);

  // Password update
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Subscription
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    if (!isLoggedIn) {
      router.replace('/');
      return;
    }
    fetchUserInfo();
  }, [isLoggedIn, router]);

  const fetchUserInfo = async () => {
    try {
      setLoading(true);
      const data = await authAPI.getMe();
      setUserEmail(data.user?.email || '');
      setNewEmail(data.user?.email || '');
    } catch (error: any) {
      console.error('Error fetching user info:', error);
      setToastMessage('Failed to load user information');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateEmail = async () => {
    if (!newEmail.trim()) {
      setEmailError('Email is required');
      return;
    }

    if (newEmail === userEmail) {
      setEmailError('New email must be different from current email');
      return;
    }

    setIsUpdatingEmail(true);
    setEmailError('');

    try {
      await authAPI.updateEmail(newEmail);
      setUserEmail(newEmail);
      setToastMessage('Email updated successfully!');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error: any) {
      setEmailError(error.message || 'Failed to update email');
    } finally {
      setIsUpdatingEmail(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('All fields are required');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    setIsUpdatingPassword(true);
    setPasswordError('');

    try {
      await authAPI.updatePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordFields(false);
      setToastMessage('Password updated successfully!');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error: any) {
      setPasswordError(error.message || 'Failed to update password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.push('/')}
            style={styles.logoButton}
          >
            <Image
              source={require("../assets/images/logo.png")}
              style={styles.logo}
              contentFit="contain"
            />
          </Pressable>
          <Text style={styles.headerTitle}>User Settings</Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* User Information */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Account Information</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{userEmail}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Current Subscription</Text>
                <Text style={[styles.infoValue, styles.subscriptionValue]}>
                  {TIER_DISPLAY_NAMES[subscriptionTier]} Plan
                </Text>
              </View>
            </View>

            {/* Update Email */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Update Email</Text>
              <TextInput
                style={[
                  styles.input,
                  emailFocused && styles.inputFocused,
                  emailError && styles.inputError
                ]}
                value={newEmail}
                onChangeText={(text) => {
                  setNewEmail(text);
                  setEmailError('');
                }}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                placeholder="New email address"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
              {emailError && (
                <Text style={styles.errorText}>{emailError}</Text>
              )}
              <Pressable
                onPress={handleUpdateEmail}
                disabled={isUpdatingEmail || newEmail === userEmail}
                style={[
                  styles.button,
                  (isUpdatingEmail || newEmail === userEmail) && styles.buttonDisabled
                ]}
              >
                <Text style={styles.buttonText}>
                  {isUpdatingEmail ? 'Updating...' : 'Update Email'}
                </Text>
              </Pressable>
            </View>

            {/* Update Password */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Update Password</Text>
              {!showPasswordFields ? (
                <Pressable
                  onPress={() => setShowPasswordFields(true)}
                  style={[styles.button, styles.secondaryButton]}
                >
                  <Text style={styles.secondaryButtonText}>Change Password</Text>
                </Pressable>
              ) : (
                <View style={styles.passwordFields}>
                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      value={currentPassword}
                      onChangeText={(text) => {
                        setCurrentPassword(text);
                        setPasswordError('');
                      }}
                      placeholder="Current password"
                      placeholderTextColor="#9CA3AF"
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                    <Pressable
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeButton}
                    >
                      <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
                    </Pressable>
                  </View>
                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      value={newPassword}
                      onChangeText={(text) => {
                        setNewPassword(text);
                        setPasswordError('');
                      }}
                      placeholder="New password (min 6 characters)"
                      placeholderTextColor="#9CA3AF"
                      secureTextEntry={!showNewPassword}
                      autoCapitalize="none"
                    />
                    <Pressable
                      onPress={() => setShowNewPassword(!showNewPassword)}
                      style={styles.eyeButton}
                    >
                      <Text style={styles.eyeIcon}>{showNewPassword ? '👁️' : '👁️‍🗨️'}</Text>
                    </Pressable>
                  </View>
                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      value={confirmPassword}
                      onChangeText={(text) => {
                        setConfirmPassword(text);
                        setPasswordError('');
                      }}
                      placeholder="Confirm new password"
                      placeholderTextColor="#9CA3AF"
                      secureTextEntry={!showConfirmPassword}
                      autoCapitalize="none"
                    />
                    <Pressable
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={styles.eyeButton}
                    >
                      <Text style={styles.eyeIcon}>{showConfirmPassword ? '👁️' : '👁️‍🗨️'}</Text>
                    </Pressable>
                  </View>
                  {passwordError && (
                    <Text style={styles.errorText}>{passwordError}</Text>
                  )}
                  <View style={styles.passwordButtons}>
                    <Pressable
                      onPress={() => {
                        setShowPasswordFields(false);
                        setCurrentPassword('');
                        setNewPassword('');
                        setConfirmPassword('');
                        setPasswordError('');
                      }}
                      style={[styles.button, styles.secondaryButton, { flex: 1 }]}
                    >
                      <Text style={styles.secondaryButtonText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      onPress={handleUpdatePassword}
                      disabled={isUpdatingPassword}
                      style={[
                        styles.button,
                        { flex: 1 },
                        isUpdatingPassword && styles.buttonDisabled
                      ]}
                    >
                      <Text style={styles.buttonText}>
                        {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </View>

            {/* Logout */}
            <View style={[styles.section, styles.logoutSection]}>
              <Text style={styles.sectionTitle}>Account Actions</Text>
              <Pressable
                onPress={handleLogout}
                style={[styles.button, styles.logoutButton]}
              >
                <Text style={styles.logoutButtonText}>Logout</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>

        {showToast && (
          <View style={styles.toast}>
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        )}

        <SubscribeModal
          visible={showSubscribeModal}
          onClose={() => setShowSubscribeModal(false)}
          onSubscribeSuccess={() => {
            setToastMessage('Subscription updated successfully!');
            setShowToast(true);
            setShowSubscribeModal(false);
            checkSubscription();
            setTimeout(() => setShowToast(false), 3000);
          }}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    backgroundColor: '#DC143C',
    paddingTop: 16,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoButton: {
    position: 'absolute',
    left: 16,
  },
  logo: {
    width: 40,
    height: 40,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFD700',
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  content: {
    padding: 20,
    gap: 24,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
  },
  logoutSection: {
    borderColor: '#FECACA',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 16,
  },
  infoRow: {
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#111827',
  },
  subscriptionValue: {
    fontWeight: '600',
  },
  input: {
    width: '100%',
    borderWidth: 2,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    color: '#000000',
    borderColor: '#E5E7EB',
    marginBottom: 12,
  },
  inputFocused: {
    borderColor: '#DC143C',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    marginBottom: 12,
  },
  button: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#DC143C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#D1D5DB',
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryButton: {
    backgroundColor: '#F3F4F6',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  passwordFields: {
    gap: 12,
  },
  passwordInputContainer: {
    position: 'relative',
  },
  passwordInput: {
    width: '100%',
    borderWidth: 2,
    borderRadius: 8,
    padding: 12,
    paddingRight: 48,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    color: '#000000',
    borderColor: '#E5E7EB',
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: [{ translateY: -10 }],
    padding: 4,
  },
  eyeIcon: {
    fontSize: 20,
  },
  passwordButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: '#EF4444',
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  toast: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: '#22C55E',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
