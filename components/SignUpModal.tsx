/**
 * Legacy Sign Up / Login modal — disabled for free-to-play + remove-ads model.
 * Kept for future account work. TabBar and wc-detail no longer mount this component.
 */
import { useSubscription } from "@/hooks/useSubscription";
import { authAPI } from "@/utils/api";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

interface SignUpModalProps {
  visible: boolean;
  onClose: () => void;
  isProcessing: boolean;
  onLoginSuccess?: () => void;
}

export default function SignUpModal({
  visible,
  onClose,
  isProcessing,
  onLoginSuccess,
}: SignUpModalProps) {
  const { login } = useSubscription();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthProcessing, setIsAuthProcessing] = useState(false);

  const handleClose = () => {
    setError("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
    onClose();
  };

  const handleLoginSignup = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setIsAuthProcessing(true);
    setError("");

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
        setPassword("");
        setError("");
      }
    } catch (err: unknown) {
      console.error("Auth error:", err);
      const message = err instanceof Error ? err.message : "Failed to authenticate. Please try again.";
      setError(message);
    } finally {
      setIsAuthProcessing(false);
    }
  };

  const disabled = !email.trim() || !password.trim() || isAuthProcessing || isProcessing;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
        <View style={styles.modalContent}>
          <Pressable onPress={handleClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </Pressable>

          <Text style={styles.title}>Sign Up / Login</Text>
          <Text style={styles.subtitle}>Unlock World Cup History</Text>

          <View style={styles.modeToggle}>
            <Pressable
              onPress={() => {
                setIsLoginMode(false);
                setError("");
              }}
              style={[styles.modeButton, !isLoginMode && styles.modeButtonActive]}
            >
              <Text style={[styles.modeButtonText, !isLoginMode && styles.modeButtonTextActive]}>
                Sign Up
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setIsLoginMode(true);
                setError("");
              }}
              style={[styles.modeButton, isLoginMode && styles.modeButtonActive]}
            >
              <Text style={[styles.modeButtonText, isLoginMode && styles.modeButtonTextActive]}>
                Login
              </Text>
            </Pressable>
          </View>

          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TextInput
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setError("");
            }}
            onFocus={() => setEmailFocused(true)}
            onBlur={() => setEmailFocused(false)}
            placeholder="Email address"
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            style={[styles.input, emailFocused && styles.inputFocused]}
          />

          <View style={styles.passwordRow}>
            <TextInput
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setError("");
              }}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
              placeholder="Password"
              secureTextEntry={!showPassword}
              autoComplete={isLoginMode ? "password" : "new-password"}
              style={[styles.input, styles.passwordInput, passwordFocused && styles.inputFocused]}
            />
            <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
              <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#6B7280" />
            </Pressable>
          </View>

          <Pressable
            onPress={handleLoginSignup}
            disabled={disabled}
            style={[styles.submitButton, disabled && styles.submitButtonDisabled]}
          >
            {isAuthProcessing ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>
                {isLoginMode ? "Login" : "Sign Up"}
              </Text>
            )}
          </Pressable>

          <Text style={styles.termsText}>By signing up, you agree to our Terms of Service</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
  },
  closeButton: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 1,
    padding: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000000",
    textAlign: "center",
    marginTop: 8,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#DC143C",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 20,
  },
  modeToggle: {
    flexDirection: "row",
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    padding: 4,
    marginBottom: 16,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  modeButtonActive: {
    backgroundColor: "#DC143C",
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
  },
  modeButtonTextActive: {
    color: "#FFFFFF",
  },
  errorContainer: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 8,
  },
  errorText: {
    fontSize: 14,
    color: "#DC2626",
    textAlign: "center",
  },
  input: {
    borderWidth: 2,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#000000",
    backgroundColor: "#FFFFFF",
    marginBottom: 12,
  },
  inputFocused: {
    borderColor: "#DC143C",
  },
  passwordRow: {
    position: "relative",
    marginBottom: 12,
  },
  passwordInput: {
    marginBottom: 0,
    paddingRight: 48,
  },
  eyeButton: {
    position: "absolute",
    right: 12,
    top: 14,
  },
  submitButton: {
    backgroundColor: "#DC143C",
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 4,
  },
  submitButtonDisabled: {
    backgroundColor: "#D1D5DB",
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  termsText: {
    marginTop: 12,
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
  },
});
