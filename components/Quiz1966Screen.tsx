import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import EnglandFlag from '@/components/EnglandFlag';
import {
  QUIZ_CONFIGS,
  QUIZ_POINTS_KEY,
  QuizVariant,
  normalizeAnswer,
  shuffleLetters,
  splitIntoEvenRows,
} from '@/constants/quiz1966';

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

type SlotState = {
  letter: string;
  tileId: string;
} | null;

type BankTile = {
  id: string;
  letter: string;
  used: boolean;
};

function buildBank(answer: string): BankTile[] {
  const letters = shuffleLetters(answer.split(''));
  return letters.map((letter, i) => ({
    id: `${letter}-${i}`,
    letter,
    used: false,
  }));
}

function buildSlots(answer: string): SlotState[] {
  return Array.from({ length: answer.length }, () => null);
}

type Quiz1966ScreenProps = {
  variant: QuizVariant;
};

export default function Quiz1966Screen({ variant }: Quiz1966ScreenProps) {
  const router = useRouter();
  const config = QUIZ_CONFIGS[variant];
  const { theme, questions, title } = config;

  const [questionIndex, setQuestionIndex] = useState(0);
  const [points, setPoints] = useState(0);
  const [slots, setSlots] = useState<SlotState[]>([]);
  const [bank, setBank] = useState<BankTile[]>([]);
  const [isCorrect, setIsCorrect] = useState(false);
  const [scored, setScored] = useState(false);
  const [clueIndices, setClueIndices] = useState<Set<number>>(new Set());

  const question = questions[questionIndex];
  const answer = normalizeAnswer(question.answer);
  const totalQuestions = questions.length;
  const showClear = questionIndex === 0;
  const progress = (questionIndex + (isCorrect ? 1 : 0)) / totalQuestions;

  const loadQuestion = useCallback(
    (index: number) => {
      const q = questions[index];
      const normalized = normalizeAnswer(q.answer);
      setSlots(buildSlots(normalized));
      setBank(buildBank(normalized));
      setIsCorrect(false);
      setScored(false);
      setClueIndices(new Set());
    },
    [questions],
  );

  useEffect(() => {
    AsyncStorage.getItem(QUIZ_POINTS_KEY).then((stored) => {
      if (stored) setPoints(parseInt(stored, 10) || 0);
    });
  }, []);

  useEffect(() => {
    loadQuestion(questionIndex);
  }, [questionIndex, loadQuestion]);

  const filledAnswer = useMemo(
    () => slots.map((s) => s?.letter ?? '').join(''),
    [slots],
  );

  useEffect(() => {
    if (
      !scored &&
      filledAnswer.length === answer.length &&
      filledAnswer === answer
    ) {
      setIsCorrect(true);
      setScored(true);
      const earned = clueIndices.size > 0 ? 8 : 12;
      setPoints((prev) => {
        const next = prev + earned;
        AsyncStorage.setItem(QUIZ_POINTS_KEY, String(next));
        return next;
      });
    }
  }, [filledAnswer, answer, clueIndices.size, scored]);

  const slotRows = useMemo(
    () => splitIntoEvenRows(slots, 5),
    [slots],
  );

  const bankRows = useMemo(() => {
    const available = bank.filter((t) => !t.used);
    return splitIntoEvenRows(
      available.map((t) => t.id),
      5,
    ).map((rowIds) => rowIds.map((id) => bank.find((t) => t.id === id)!));
  }, [bank]);

  const handleTilePress = (tile: BankTile) => {
    if (tile.used || isCorrect) return;
    const emptyIndex = slots.findIndex((s) => s === null);
    if (emptyIndex === -1) return;

    setSlots((prev) => {
      const next = [...prev];
      next[emptyIndex] = { letter: tile.letter, tileId: tile.id };
      return next;
    });
    setBank((prev) =>
      prev.map((t) => (t.id === tile.id ? { ...t, used: true } : t)),
    );
  };

  const handleSlotPress = (slotIndex: number) => {
    if (isCorrect) return;
    const slot = slots[slotIndex];
    if (!slot) return;

    setSlots((prev) => {
      const next = [...prev];
      next[slotIndex] = null;
      return next;
    });
    setBank((prev) =>
      prev.map((t) => (t.id === slot.tileId ? { ...t, used: false } : t)),
    );
  };

  const handleClear = () => {
    if (!showClear || isCorrect) return;
    loadQuestion(questionIndex);
  };

  const handleClue = () => {
    if (isCorrect) return;
    const emptyIndices = slots
      .map((s, i) => (s === null ? i : -1))
      .filter((i) => i >= 0 && !clueIndices.has(i));

    if (emptyIndices.length === 0) return;

    const pick = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    const letter = answer[pick];

    const tileIndex = bank.findIndex((t) => !t.used && t.letter === letter);
    const clueTileId = tileIndex >= 0 ? bank[tileIndex].id : `clue-${pick}`;

    setSlots((prev) => {
      const next = [...prev];
      next[pick] = { letter, tileId: clueTileId };
      return next;
    });
    setClueIndices((prev) => new Set(prev).add(pick));

    if (tileIndex >= 0) {
      setBank((prev) =>
        prev.map((t, i) => (i === tileIndex ? { ...t, used: true } : t)),
      );
    }
  };

  const handleNext = () => {
    if (questionIndex < totalQuestions - 1) {
      setQuestionIndex((i) => i + 1);
    } else {
      router.back();
    }
  };

  let slotOffset = 0;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.screenBg }]}>
      <View style={styles.header}>
        <EnglandFlag size={isSmallScreen ? 80 : 96} />
        <View style={styles.pointsBlock}>
          <Text style={styles.pointsLabel}>POINTS</Text>
          <Text style={styles.pointsValue}>{points}</Text>
        </View>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Ionicons name="chevron-back" size={28} color="#FCD34D" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.card,
            { backgroundColor: theme.cardBg, borderColor: theme.cardBorder },
          ]}
        >
          <View style={styles.cardTopRow}>
            <Text style={[styles.quizTitle, { color: theme.titleColor }]}>
              {title}
            </Text>
            <Text style={[styles.counter, { color: theme.counterColor }]}>
              {questionIndex + 1}/{totalQuestions}
            </Text>
          </View>

          <View style={[styles.progressTrack, { backgroundColor: theme.progressTrack }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(progress * 100, 100)}%`, backgroundColor: theme.progressFill },
              ]}
            />
          </View>

          <Text style={styles.clipArt}>{question.clipArt}</Text>
          <Text style={styles.shortClue}>{question.shortClue.toUpperCase()}</Text>

          <View style={styles.slotsArea}>
            {slotRows.map((row, rowIdx) => {
              const rowStart = slotOffset;
              slotOffset += row.length;
              return (
                <View key={`slot-row-${rowIdx}`} style={styles.tileRow}>
                  {row.map((slot, colIdx) => {
                    const globalIdx = rowStart + colIdx;
                    const filled = slot !== null;
                    return (
                      <TouchableOpacity
                        key={`slot-${globalIdx}`}
                        onPress={() => handleSlotPress(globalIdx)}
                        disabled={!filled || isCorrect}
                        style={[
                          styles.slot,
                          {
                            backgroundColor: filled ? theme.slotFilled : theme.slotEmpty,
                            borderColor: clueIndices.has(globalIdx) ? '#FCD34D' : 'transparent',
                          },
                        ]}
                      >
                        <Text style={[styles.slotLetter, { color: theme.tileText }]}>
                          {slot?.letter ?? ''}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })}
          </View>

          <View style={styles.bankArea}>
            {bankRows.map((row, rowIdx) => (
              <View key={`bank-row-${rowIdx}`} style={styles.tileRow}>
                {row.map((tile) => (
                  <TouchableOpacity
                    key={tile.id}
                    onPress={() => handleTilePress(tile)}
                    disabled={tile.used || isCorrect}
                    style={[
                      styles.tile,
                      {
                        backgroundColor: theme.tileBg,
                        opacity: tile.used ? 0.35 : 1,
                      },
                    ]}
                  >
                    <Text style={[styles.tileLetter, { color: theme.tileText }]}>
                      {tile.letter}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>

          <View style={[styles.controlBar, { backgroundColor: theme.controlBar }]}>
            {showClear ? (
              <TouchableOpacity
                onPress={handleClear}
                style={[
                  styles.controlButton,
                  { backgroundColor: theme.buttonBg, borderColor: theme.buttonBorder },
                ]}
              >
                <Text style={[styles.controlButtonText, { color: theme.buttonText }]}>
                  Clear
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.controlSpacer} />
            )}

            <Text style={styles.hintText}>Tap tiles to fill, tap slots to undo</Text>

            <TouchableOpacity
              onPress={handleClue}
              disabled={isCorrect}
              style={[
                styles.controlButton,
                { backgroundColor: theme.buttonBg, borderColor: theme.buttonBorder },
              ]}
            >
              <Text style={[styles.controlButtonText, { color: theme.buttonText }]}>
                Clue
              </Text>
            </TouchableOpacity>
          </View>

          {isCorrect && (
            <View style={styles.feedbackBlock}>
              <Text style={styles.correctLabel}>Correct! 🏆</Text>
              <Text style={styles.feedbackText}>{question.feedback}</Text>
            </View>
          )}

          {isCorrect && (
            <TouchableOpacity onPress={handleNext} activeOpacity={0.85}>
              <LinearGradient
                colors={theme.nextGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.nextButton}
              >
                <Text style={[styles.nextText, { color: theme.nextText }]}>
                  {questionIndex < totalQuestions - 1 ? 'NEXT' : 'FINISH'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const TILE = isSmallScreen ? 36 : 42;
const SLOT = isSmallScreen ? 34 : 40;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pointsBlock: {
    alignItems: 'center',
    flex: 1,
  },
  pointsLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  pointsValue: {
    fontSize: isSmallScreen ? 36 : 44,
    fontWeight: '900',
    color: '#FCD34D',
    lineHeight: isSmallScreen ? 40 : 48,
  },
  backButton: {
    padding: 4,
    minWidth: 40,
    alignItems: 'flex-end',
  },
  scrollContent: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  card: {
    borderRadius: 20,
    borderWidth: 2,
    padding: isSmallScreen ? 14 : 18,
    gap: 12,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  quizTitle: {
    fontSize: isSmallScreen ? 15 : 17,
    fontWeight: '800',
    flex: 1,
    textShadowColor: '#FFFFFF',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
  },
  counter: {
    fontSize: 16,
    fontWeight: '800',
    marginLeft: 8,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  clipArt: {
    fontSize: isSmallScreen ? 48 : 56,
    textAlign: 'center',
    marginTop: 4,
  },
  shortClue: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  slotsArea: {
    gap: 6,
    alignItems: 'center',
    marginTop: 4,
  },
  bankArea: {
    gap: 6,
    alignItems: 'center',
    marginTop: 4,
  },
  tileRow: {
    flexDirection: 'row',
    gap: 5,
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  slot: {
    width: SLOT,
    height: SLOT,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  slotLetter: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '800',
  },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLetter: {
    fontSize: isSmallScreen ? 17 : 20,
    fontWeight: '800',
  },
  controlBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginTop: 4,
    gap: 6,
  },
  controlButton: {
    borderWidth: 1.5,
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    minWidth: 56,
    alignItems: 'center',
  },
  controlSpacer: {
    minWidth: 56,
  },
  controlButtonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  hintText: {
    flex: 1,
    fontSize: 9,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 12,
  },
  feedbackBlock: {
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  correctLabel: {
    fontSize: 18,
    fontWeight: '800',
    color: '#22C55E',
  },
  feedbackText: {
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  nextButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  nextText: {
    fontSize: 22,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: 1,
  },
});
