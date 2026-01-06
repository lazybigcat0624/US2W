import React, { useState } from 'react';
import {
  Dimensions,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

interface SignUpModalProps {
  visible: boolean;
  onClose: () => void;
  onSubscribe: (isAnnual: boolean) => void;
  isProcessing?: boolean;
}

export default function SignUpModal({ visible, onClose, onSubscribe, isProcessing = false }: SignUpModalProps) {
  const [email, setEmail] = useState('');
  const [isAnnual, setIsAnnual] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = () => {
    if (email.trim()) {
      onSubscribe(isAnnual);
    }
  };

  const handleClose = () => {
    setEmail('');
    setIsAnnual(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <Text style={styles.closeButtonText}>×</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Sign Up for Basic Plan</Text>
          <Text style={styles.subtitle}>Unlock World Cup History</Text>

          <View style={styles.priceOptions}>
            <TouchableOpacity
              style={[styles.priceOption, !isAnnual && styles.priceOptionActive]}
              onPress={() => setIsAnnual(false)}
            >
              <Text style={styles.priceLabel}>Monthly</Text>
              <Text style={styles.price}>£3<Text style={styles.pricePeriod}>/mo</Text></Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.priceOption, isAnnual && styles.priceOptionActive]}
              onPress={() => setIsAnnual(true)}
            >
              <Text style={styles.priceLabel}>Annual</Text>
              <Text style={styles.price}>£30<Text style={styles.pricePeriod}>/yr</Text></Text>
              <Text style={styles.savings}>Save £6</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.features}>
            <Text style={styles.feature}>✓ Selected WC tournaments (1950-1982)</Text>
            <Text style={styles.feature}>✓ Detailed match analysis</Text>
            <Text style={styles.feature}>✓ Historical insights</Text>
          </View>

          <View style={styles.form}>
            <TextInput
              style={[styles.input, isFocused && styles.inputFocused]}
              placeholder="Email address"
              placeholderTextColor="#888"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            />

            <TouchableOpacity
              style={[styles.submitButton, (!email.trim() || isProcessing) && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={!email.trim() || isProcessing}
            >
              <Text style={styles.submitButtonText}>
                {isProcessing ? 'Processing...' : 'Get Started'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.termsText}>
              By signing up, you agree to our Terms of Service
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: isSmallScreen ? 16 : 20,
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: isSmallScreen ? 20 : 24,
    width: '100%',
    maxWidth: 400,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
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
  closeButtonText: {
    fontSize: 28,
    color: '#666666',
    fontWeight: '300',
  },
  title: {
    fontSize: isSmallScreen ? 24 : 28,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
    marginTop: 8,
  },
  subtitle: {
    fontSize: isSmallScreen ? 16 : 18,
    color: '#DC143C',
    marginBottom: 24,
    textAlign: 'center',
    fontWeight: '600',
  },
  priceOptions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  priceOption: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    padding: isSmallScreen ? 14 : 16,
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
  },
  priceOptionActive: {
    borderColor: '#DC143C',
    backgroundColor: '#FFF5F5',
  },
  priceLabel: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 6,
  },
  price: {
    fontSize: isSmallScreen ? 20 : 24,
    fontWeight: 'bold',
    color: '#000000',
  },
  pricePeriod: {
    fontSize: 14,
    fontWeight: 'normal',
  },
  savings: {
    fontSize: 10,
    color: '#22C55E',
    marginTop: 4,
    fontWeight: '600',
  },
  features: {
    marginBottom: 20,
    gap: 8,
  },
  feature: {
    fontSize: isSmallScreen ? 13 : 14,
    color: '#333333',
    lineHeight: 20,
  },
  form: {
    gap: 16,
  },
  input: {
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    padding: isSmallScreen ? 14 : 16,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    color: '#000000',
  },
  inputFocused: {
    borderColor: '#DC143C',
  },
  submitButton: {
    backgroundColor: '#DC143C',
    borderRadius: 8,
    padding: isSmallScreen ? 14 : 16,
    alignItems: 'center',
    marginTop: 4,
  },
  submitButtonDisabled: {
    backgroundColor: '#CCCCCC',
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: 'bold',
  },
  termsText: {
    fontSize: 11,
    color: '#888888',
    textAlign: 'center',
    lineHeight: 16,
  },
});

