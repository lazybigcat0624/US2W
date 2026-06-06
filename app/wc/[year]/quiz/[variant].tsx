import { useLocalSearchParams } from 'expo-router';
import Quiz1966Screen from '@/components/Quiz1966Screen';
import { QuizVariant } from '@/constants/quiz1966';
import { View, Text, StyleSheet } from 'react-native';

const VALID_VARIANTS: QuizVariant[] = ['main', 'setbacks', 'pivots'];

export default function QuizPage() {
  const { variant } = useLocalSearchParams<{ variant: string }>();

  if (!variant || !VALID_VARIANTS.includes(variant as QuizVariant)) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>Quiz not found</Text>
      </View>
    );
  }

  return <Quiz1966Screen variant={variant as QuizVariant} />;
}

const styles = StyleSheet.create({
  error: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7f1d1d',
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
});
