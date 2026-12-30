import DemoHeader from "@/components/demo/DemoHeader";
import LetterGridQuiz, { TilePaletteContext } from "@/components/LetterGridQuiz";
import { useDemoPalette } from "@/constants/demoTheme";
import { LetterSlot, LetterTile, QuizQuestion } from "@/constants/types";
import {
  buildLetterSlots,
  buildLetterTiles,
  findFirstEmptySlotIndex,
  isSlotsComplete,
} from "@/utils/letterQuiz";
import { useScreenLayout } from "@/utils/responsive";
import { Image } from "expo-image";
import { useCallback, useMemo, useState } from "react";
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

type Prepared = QuizQuestion & { tiles: LetterTile[]; slots: LetterSlot[] };

function prepare(questions: QuizQuestion[]): Prepared[] {
  const { width, height } = Dimensions.get("window");
  return questions.map((q) => ({
    ...q,
    tiles: buildLetterTiles(q, width, height),
    slots: buildLetterSlots(q, width, height),
  }));
}

/** Fill every slot with its correct letter, using this question's tiles. */
function solvedSlots(q: Prepared): LetterSlot[] {
  const used = new Set<string>();
  return q.slots.map((slot) => {
    const tile = q.tiles.find((t) => t.letter === slot.expectedLetter && !used.has(t.id));
    if (tile) used.add(tile.id);
    return { ...slot, tileId: tile?.id ?? null, letter: slot.expectedLetter, locked: true };
  });
}

type Outcome = "correct" | "incorrect" | null;

/**
 * The stripped-down demo quiz: one try per question. Check shows Correct! or
 * Incorrect with the right answer and its explanation; the end screen gives a
 * score out of the number of questions and Play Again.
 */
export default function DemoQuiz({ questions }: { questions: QuizQuestion[] }) {
  const p = useDemoPalette();
  const { isSmallPhone } = useScreenLayout();
  const [items, setItems] = useState(() => prepare(questions));
  const [index, setIndex] = useState(0);
  const [slots, setSlots] = useState<LetterSlot[]>(() => items[0]?.slots ?? []);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [showFact, setShowFact] = useState(true);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [dragging, setDragging] = useState(false);
  const scrollGesture = useMemo(() => Gesture.Native(), []);

  const q = items[index];
  const total = items.length;
  const revealed = outcome !== null;

  const availableTiles = useMemo(() => {
    if (!q) return [];
    const used = new Set(slots.map((s) => s.tileId).filter(Boolean));
    return q.tiles.filter((t) => !used.has(t.id));
  }, [q, slots]);

  const placeTile = useCallback(
    (tileId: string, slotIndex: number) => {
      if (revealed || !q) return;
      const tile = q.tiles.find((t) => t.id === tileId);
      if (!tile) return;
      setSlots((prev) => {
        const next = prev.map((s) => ({ ...s }));
        const target = next[slotIndex];
        if (!target || target.letter !== null) return prev;
        const from = next.findIndex((s) => s.tileId === tileId);
        if (from >= 0) next[from] = { ...next[from], tileId: null, letter: null };
        next[slotIndex] = { ...target, tileId, letter: tile.letter };
        return next;
      });
    },
    [revealed, q],
  );

  const placeFirstEmpty = useCallback(
    (tileId: string) => {
      const i = findFirstEmptySlotIndex(slots);
      if (i !== null) placeTile(tileId, i);
    },
    [slots, placeTile],
  );

  const removeTile = useCallback(
    (slotIndex: number) => {
      if (revealed) return;
      setSlots((prev) =>
        prev.map((s, i) => (i === slotIndex ? { ...s, tileId: null, letter: null } : s)),
      );
    },
    [revealed],
  );

  const check = () => {
    if (!q || revealed || !isSlotsComplete(slots)) return;
    const right = slots.every((s) => s.letter === s.expectedLetter);
    if (right) setScore((n) => n + 1);
    setOutcome(right ? "correct" : "incorrect");
    setSlots(right ? slots.map((s) => ({ ...s, locked: true })) : solvedSlots(q));
    setShowFact(true);
  };

  const next = () => {
    if (index + 1 >= total) {
      setFinished(true);
      return;
    }
    const n = index + 1;
    setIndex(n);
    setSlots(items[n].slots);
    setOutcome(null);
  };

  const playAgain = () => {
    const fresh = prepare(questions);
    setItems(fresh);
    setIndex(0);
    setSlots(fresh[0]?.slots ?? []);
    setOutcome(null);
    setScore(0);
    setFinished(false);
  };

  if (finished || !q) {
    return (
      <View style={[styles.screen, { backgroundColor: p.bg }]}>
        <DemoHeader />
        <View style={styles.resultWrap}>
          <View style={[styles.resultCard, { backgroundColor: p.cardBg, borderColor: p.cardBorder }]}>
            <Text style={[styles.resultText, { color: p.text }]}>
              You scored {score} of {total}
            </Text>
            <Pressable
              onPress={playAgain}
              style={({ pressed }) => [styles.button, styles.resultButton, { backgroundColor: p.red }, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={[styles.buttonText, styles.resultButtonText, { color: p.onRed }]}>PLAY AGAIN</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  const complete = isSlotsComplete(slots);

  return (
    <View style={[styles.screen, { backgroundColor: p.bg }]}>
      <DemoHeader />
      <GestureDetector gesture={scrollGesture}>
        <ScrollView
          scrollEnabled={!dragging}
          bounces={false}
          contentContainerStyle={[styles.content, isSmallPhone && styles.contentSmall]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.topRow}>
            <Text style={[styles.qNumber, { color: p.text }]}>Q{index + 1}</Text>
            <Text style={[styles.counter, { color: p.muted }]}>
              {index + 1}/{total}
            </Text>
          </View>
          <View style={[styles.track, { backgroundColor: p.track }]}>
            <View
              style={[
                styles.fill,
                { backgroundColor: p.red, width: `${Math.round(((index + 1) / total) * 100)}%` },
              ]}
            />
          </View>

          <View style={[styles.stage, isSmallPhone && styles.stageSmall]}>
            {q.pictureSource ? (
              <Image
                source={q.pictureSource}
                style={styles.picture}
                contentFit="contain"
                recyclingKey={`demo-${q.id}`}
                accessibilityLabel={q.pictureLabel}
              />
            ) : (
              <Text style={styles.emoji} accessibilityLabel={q.pictureLabel}>
                {q.picture}
              </Text>
            )}
          </View>

          <Text style={[styles.hint, { color: p.text }]} numberOfLines={2}>
            {q.hint.toUpperCase()}
          </Text>

          <TilePaletteContext.Provider value={p}>
            <LetterGridQuiz
              answer={q.answer}
              answerRows={q.answerRows}
              slots={slots}
              allTiles={q.tiles}
              availableTiles={availableTiles}
              disabled={revealed}
              collapseInput={revealed}
              showDragHint={index === 0}
              dragHintColor={p.muted}
              tileBankBackground="transparent"
              onDragActiveChange={setDragging}
              scrollNativeGesture={scrollGesture}
              onPlaceTile={placeTile}
              onPlaceTileFirstEmpty={placeFirstEmpty}
              onRemoveFromSlot={removeTile}
              onClearAll={() => undefined}
              onRevealClue={() => undefined}
            />
          </TilePaletteContext.Provider>

          {revealed ? (
            <View style={styles.answerBlock}>
              <View style={styles.answerRow}>
                <Text
                  style={[styles.outcome, { color: outcome === "correct" ? p.red : p.text }]}
                >
                  {outcome === "correct" ? "Correct!" : "Incorrect"}
                </Text>
                <Pressable onPress={() => setShowFact((v) => !v)} hitSlop={8}>
                  <Text style={[styles.toggle, { color: p.body }]}>
                    {showFact ? "Hide explanation ↑" : "See explanation ↓"}
                  </Text>
                </Pressable>
              </View>
              {showFact ? (
                <View style={[styles.fact, { backgroundColor: p.factBg, borderColor: p.factBorder }]}>
                  <Text style={[styles.factText, { color: p.text }]}>{q.fact}</Text>
                </View>
              ) : null}
              <Pressable
                onPress={next}
                style={({ pressed }) => [styles.button, { backgroundColor: p.red }, pressed && styles.pressed]}
                accessibilityRole="button"
              >
                <Text style={[styles.buttonText, { color: p.onRed }]}>NEXT</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={check}
              disabled={!complete}
              style={({ pressed }) => [
                styles.button,
                styles.checkButton,
                { backgroundColor: p.red },
                !complete && styles.disabled,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ disabled: !complete }}
            >
              <Text style={[styles.buttonText, styles.checkText, { color: p.onRed }]}>Check</Text>
            </Pressable>
          )}
        </ScrollView>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 28 },
  contentSmall: { paddingHorizontal: 12, paddingTop: 12 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  qNumber: { fontSize: 16, fontWeight: "800" },
  counter: { fontSize: 15, fontWeight: "600" },
  track: { marginTop: 10, height: 8, borderRadius: 4, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 4 },
  stage: { height: 140, marginTop: 14, alignItems: "center", justifyContent: "center" },
  stageSmall: { height: 112 },
  picture: { width: "100%", maxWidth: 240, height: "100%" },
  emoji: { fontSize: 72 },
  hint: {
    marginTop: 8,
    marginBottom: 6,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  answerBlock: { marginTop: 8 },
  answerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  outcome: { fontSize: 20, fontWeight: "800" },
  toggle: { fontSize: 14, textDecorationLine: "underline" },
  fact: { marginTop: 12, borderRadius: 10, borderWidth: 1, padding: 14 },
  factText: { fontSize: 15, lineHeight: 22 },
  button: {
    marginTop: 22,
    minHeight: 54,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  checkButton: { marginTop: 14 },
  buttonText: { fontSize: 18, fontWeight: "800", letterSpacing: 0.5 },
  checkText: { letterSpacing: 0 },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85 },
  resultWrap: { flex: 1, justifyContent: "center", paddingHorizontal: 18 },
  resultCard: { borderRadius: 14, borderWidth: 1, padding: 18, alignItems: "stretch" },
  resultText: { textAlign: "center", fontSize: 24, fontWeight: "700" },
  resultButton: { marginTop: 18, minHeight: 46 },
  resultButtonText: { fontSize: 15 },
});
