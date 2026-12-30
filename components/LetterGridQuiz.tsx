import { LetterSlot, LetterTile } from "@/constants/types";
import { UI } from "@/constants/uiTheme";
import { QUIZ_ACTION_BUTTON } from "@/constants/quizThemes";
import type { QuizButtonTheme } from "@/constants/quizThemes";
import { answerToRowWordGroups } from "@/utils/letterQuiz";
import { useScreenLayout } from "@/utils/responsive";
import { createContext, useCallback, useContext, useMemo, useRef } from "react";
import { LayoutRectangle, Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector, type NativeGesture } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

type SlotLayout = LayoutRectangle & { index: number };

/** Optional colours for slots and tiles (the US2W demo's dark/light modes). */
export type TilePalette = {
  slotBg: string;
  slotBorder: string;
  tileBg: string;
  tileBorder: string;
  tileText: string;
};

export const TilePaletteContext = createContext<TilePalette | null>(null);

type LetterGridQuizProps = {
  answer: string;
  answerRows?: string[];
  slots: LetterSlot[];
  allTiles: LetterTile[];
  availableTiles: LetterTile[];
  disabled?: boolean;
  /**
   * When true (a correct answer is revealed), the now-empty tile bank and the
   * input action buttons are removed so the freed vertical space lets the
   * "Correct!" block fit on screen — without shrinking the grid or tiles.
   */
  collapseInput?: boolean;
  showClearButton?: boolean;
  showClueButton?: boolean;
  clueDisabled?: boolean;
  /** @deprecated circular CLUE no longer shows text labels */
  clueLabel?: string;
  showPowerButton?: boolean;
  powerDisabled?: boolean;
  /** @deprecated circular POWER no longer shows text labels */
  powerLabel?: string;
  /** Tokens shown on the POWER circle badge. */
  powerTokens?: number;
  onOpenPower?: () => void;
  showWatchAdForClue?: boolean;
  watchAdForClueDisabled?: boolean;
  watchAdForClueLabel?: string;
  showDragHint?: boolean;
  dragHintColor?: string;
  tileBankBackground?: string;
  actionButtonTheme?: QuizButtonTheme;
  watchAdButtonTheme?: QuizButtonTheme;
  onPlaceTile: (tileId: string, slotIndex: number) => void;
  onPlaceTileFirstEmpty: (tileId: string) => void;
  onRemoveFromSlot: (slotIndex: number) => void;
  onClearAll: () => void;
  onRevealClue: () => void;
  onWatchAdForClue?: () => void;
  /** Fired when a tile drag starts/ends so parent ScrollViews can lock scrolling. */
  onDragActiveChange?: (active: boolean) => void;
  /** Parent ScrollView native gesture — tiles block it so dragging does not pan the screen. */
  scrollNativeGesture?: NativeGesture;
};

type ScrabbleTileFaceProps = {
  letter: string;
  style?: object;
};

function ScrabbleTileFace({ letter, style }: ScrabbleTileFaceProps) {
  const size =
    typeof style === "object" && style && "width" in style && typeof style.width === "number"
      ? style.width
      : 42;
  const letterSize = size <= 34 ? 16 : size <= 38 ? 18 : 22;

  const palette = useContext(TilePaletteContext);
  return (
    <View
      style={[
        styles.tile,
        palette && {
          backgroundColor: palette.tileBg,
          borderColor: palette.tileBorder,
          borderWidth: 1,
          borderRadius: 8,
          shadowOpacity: 0.12,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.tileLetter,
          { fontSize: letterSize },
          palette && { color: palette.tileText, fontWeight: "800" },
        ]}
      >
        {letter}
      </Text>
    </View>
  );
}

type AnswerSlotProps = {
  slot: LetterSlot;
  tileSize: number;
  gridEmptySize: number;
  disabled?: boolean;
  onRemoveFromSlot: (slotIndex: number) => void;
  onRegister: (index: number, node: View | null) => void;
};

function AnswerSlot({
  slot,
  tileSize,
  gridEmptySize,
  disabled,
  onRemoveFromSlot,
  onRegister,
}: AnswerSlotProps) {
  const isLocked = Boolean(slot.locked);
  const palette = useContext(TilePaletteContext);

  return (
    <View ref={(node) => onRegister(slot.index, node)}>
      <Pressable
        disabled={disabled || isLocked || slot.letter === null}
        onPress={() => onRemoveFromSlot(slot.index)}
        hitSlop={6}
        style={[styles.slotHitArea, { width: tileSize, height: tileSize }]}
      >
        {slot.letter ? (
          <ScrabbleTileFace
            letter={slot.letter}
            style={{ width: tileSize, height: tileSize }}
          />
        ) : (
          <View
            style={[
              styles.slot,
              { width: gridEmptySize, height: gridEmptySize },
              palette && {
                backgroundColor: palette.slotBg,
                borderColor: palette.slotBorder,
                borderRadius: 8,
                shadowOpacity: 0,
                elevation: 0,
              },
              isLocked && !palette ? styles.slotLocked : null,
            ]}
          />
        )}
      </Pressable>
    </View>
  );
}

type DraggableTileProps = {
  tile: LetterTile;
  tileSize: number;
  disabled?: boolean;
  onDrop: (tileId: string, x: number, y: number) => void;
  onTap: (tileId: string) => void;
  onDragActiveChange?: (active: boolean) => void;
  scrollNativeGesture?: NativeGesture;
};

function DraggableTile({
  tile,
  tileSize,
  disabled,
  onDrop,
  onTap,
  onDragActiveChange,
  scrollNativeGesture,
}: DraggableTileProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const zIndex = useSharedValue(1);

  const setDragActive = useCallback(
    (active: boolean) => {
      onDragActiveChange?.(active);
    },
    [onDragActiveChange],
  );

  const handleDrop = useCallback(
    (absoluteX: number, absoluteY: number) => {
      onDrop(tile.id, absoluteX, absoluteY);
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
      scale.value = withSpring(1);
      zIndex.value = 1;
    },
    [onDrop, scale, tile.id, translateX, translateY, zIndex],
  );

  const pan = Gesture.Pan()
    .enabled(!disabled)
    .averageTouches(true)
    .maxPointers(1)
    .minDistance(2)
    .onTouchesDown(() => {
      runOnJS(setDragActive)(true);
    })
    .onBegin(() => {
      scale.value = 1.08;
      zIndex.value = 20;
    })
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      runOnJS(handleDrop)(event.absoluteX, event.absoluteY);
    })
    .onFinalize(() => {
      scale.value = withSpring(1);
      zIndex.value = 1;
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
      runOnJS(setDragActive)(false);
    });

  const panGesture = scrollNativeGesture
    ? pan.blocksExternalGesture(scrollNativeGesture)
    : pan;

  const tap = Gesture.Tap()
    .enabled(!disabled)
    .onEnd(() => {
      runOnJS(onTap)(tile.id);
    });

  // Prefer pan when the finger moves so the parent ScrollView does not steal the gesture.
  const composed = Gesture.Exclusive(panGesture, tap);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    zIndex: zIndex.value,
    elevation: zIndex.value,
    overflow: "visible" as const,
  }));

  return (
    <GestureDetector gesture={composed}>
      <Animated.View style={animatedStyle}>
        <ScrabbleTileFace letter={tile.letter} style={{ width: tileSize, height: tileSize }} />
      </Animated.View>
    </GestureDetector>
  );
}

export default function LetterGridQuiz({
  answer,
  answerRows,
  slots,
  allTiles,
  availableTiles,
  disabled = false,
  collapseInput = false,
  showClearButton = false,
  showClueButton = false,
  clueDisabled = false,
  clueLabel = "CLUE",
  showPowerButton = false,
  powerDisabled = false,
  powerLabel = "POWER",
  powerTokens = 0,
  onOpenPower,
  showWatchAdForClue = false,
  watchAdForClueDisabled = false,
  watchAdForClueLabel = "Watch ad for clue",
  showDragHint = false,
  dragHintColor = "#E2E8F0",
  tileBankBackground = "rgba(15, 23, 42, 0.35)",
  actionButtonTheme,
  watchAdButtonTheme,
  onPlaceTile,
  onPlaceTileFirstEmpty,
  onRemoveFromSlot,
  onClearAll,
  onRevealClue,
  onWatchAdForClue,
  onDragActiveChange,
  scrollNativeGesture,
}: LetterGridQuizProps) {
  const { width: screenWidth, height: screenHeight, isSmallPhone } = useScreenLayout();
  const rowWordGroups = useMemo(
    () => answerToRowWordGroups(answer, screenWidth, screenHeight, answerRows),
    [answer, answerRows, screenHeight, screenWidth],
  );
  const tileBankRows = useMemo(() => {
    const bankRows = new Map<number, LetterTile[]>();
    for (const tile of allTiles) {
      const row = bankRows.get(tile.bankRow) ?? [];
      row.push(tile);
      bankRows.set(tile.bankRow, row);
    }
    return [...bankRows.entries()]
      .sort(([a], [b]) => a - b)
      .map(([, rowTiles]) => rowTiles.sort((a, b) => a.bankCol - b.bankCol));
  }, [allTiles]);
  // Scroll + play-card padding on both sides (bonus packs use playCard).
  // Small phones are prone to left/right clipping (letters cut off on the first
  // grid row). Be a bit more conservative so the grid always fits.
  const cardHorizontalInset = isSmallPhone ? 52 : 60;
  const horizontalPadding = isSmallPhone ? 8 : 12;
  const tileBankPadding = isSmallPhone ? 2 : 4;
  const tileGap = isSmallPhone ? 4 : 6;
  const slotGap = isSmallPhone ? 4 : 5;
  const wordGap = isSmallPhone ? 12 : 16;
  const maxTileSize = isSmallPhone ? 34 : 44;
  const minTileSize = isSmallPhone ? 24 : 28;
  const availableWidth =
    screenWidth - cardHorizontalInset - horizontalPadding - tileBankPadding;

  const maxTileForRow = (
    letterCount: number,
    wordGaps: number,
    letterGap: number,
    betweenWordGap: number,
  ) => {
    if (letterCount <= 0) return maxTileSize;
    const gutters =
      Math.max(0, letterCount - 1) * letterGap + wordGaps * betweenWordGap;
    return Math.floor((availableWidth - gutters) / letterCount);
  };

  let tileSize = maxTileSize;
  for (const row of rowWordGroups) {
    const letterCount = row.reduce((sum, word) => sum + word.length, 0);
    const wordGaps = Math.max(0, row.length - 1);
    tileSize = Math.min(
      tileSize,
      maxTileForRow(letterCount, wordGaps, slotGap, wordGap),
    );
  }
  for (const bankRow of tileBankRows) {
    tileSize = Math.min(
      tileSize,
      maxTileForRow(bankRow.length, 0, tileGap, 0),
    );
  }
  tileSize = Math.max(minTileSize, Math.min(maxTileSize, tileSize));

  /** Empty grid slots draw smaller; touch target stays `tileSize`. */
  const gridEmptySize = Math.max(
    minTileSize - 4,
    Math.round(tileSize * (isSmallPhone ? 0.8 : 0.78)),
  );
  const slotRefs = useRef<(View | null)[]>([]);
  const availableTileIds = useMemo(
    () => new Set(availableTiles.map((tile) => tile.id)),
    [availableTiles],
  );

  const registerSlotRef = useCallback((index: number, node: View | null) => {
    slotRefs.current[index] = node;
  }, []);

  /**
   * Measure every answer slot at drop time. Positions cached at layout time go
   * stale once the quiz scrolls or content above the grid changes height, and
   * a drop then lands in the wrong slot (or none, falling back to the first
   * empty one).
   */
  const measureSlots = useCallback(
    () =>
      Promise.all(
        slotRefs.current.slice(0, slots.length).map(
          (node, index) =>
            new Promise<SlotLayout | null>((resolve) => {
              if (!node) {
                resolve(null);
                return;
              }
              node.measureInWindow((x, y, width, height) =>
                resolve({ x, y, width, height, index }),
              );
            }),
        ),
      ),
    [slots.length],
  );

  const handleDrop = useCallback(
    (tileId: string, x: number, y: number) => {
      void measureSlots().then((layouts) => {
        const target = layouts.find(
          (layout) =>
            layout !== null &&
            x >= layout.x &&
            x <= layout.x + layout.width &&
            y >= layout.y &&
            y <= layout.y + layout.height,
        );
        if (target) {
          onPlaceTile(tileId, target.index);
          return;
        }
        onPlaceTileFirstEmpty(tileId);
      });
    },
    [measureSlots, onPlaceTile, onPlaceTileFirstEmpty],
  );

  let slotCursor = 0;

  const isCompact = isSmallPhone || rowWordGroups.length >= 2 || tileBankRows.length >= 2;
  const actionButton = actionButtonTheme ?? QUIZ_ACTION_BUTTON;

  return (
    <View style={[styles.wrap, isCompact && styles.wrapCompact, isSmallPhone && styles.wrapSmall]}>
      <View style={[styles.gridSection, isSmallPhone && styles.gridSectionSmall]}>
        {rowWordGroups.map((wordGroups, rowIndex) => (
          <View key={`row-${rowIndex}`} style={[styles.slotRow, { gap: slotGap }]}>
            {wordGroups.map((wordLetters, wordIndex) => (
              <View
                key={`word-${rowIndex}-${wordIndex}`}
                style={[
                  styles.wordGroup,
                  { gap: slotGap },
                  wordIndex > 0 ? { marginLeft: wordGap } : null,
                ]}
              >
                {wordLetters.map(() => {
                  const slotIndex = slotCursor;
                  slotCursor += 1;

                  return (
                    <AnswerSlot
                      key={`slot-${slotIndex}`}
                      slot={slots[slotIndex]}
                      tileSize={tileSize}
                      gridEmptySize={gridEmptySize}
                      disabled={disabled}
                      onRemoveFromSlot={onRemoveFromSlot}
                      onRegister={registerSlotRef}
                    />
                  );
                })}
              </View>
            ))}
          </View>
        ))}
      </View>

      {collapseInput ? null : (
        <>
          <View
            style={[
              styles.tileBank,
              isSmallPhone && styles.tileBankSmall,
              { backgroundColor: tileBankBackground },
            ]}
          >
            {tileBankRows.map((row, rowIndex) => (
              <View key={`tile-row-${rowIndex}`} style={[styles.tileRow, { gap: tileGap }]}>
                {row.map((tile) => (
                  <View
                    key={tile.id}
                    collapsable={false}
                    style={{ width: tileSize, height: tileSize, overflow: "visible", zIndex: 2 }}
                  >
                    {availableTileIds.has(tile.id) ? (
                      <DraggableTile
                        tile={tile}
                        disabled={disabled}
                        tileSize={tileSize}
                        onDrop={handleDrop}
                        onTap={onPlaceTileFirstEmpty}
                        onDragActiveChange={onDragActiveChange}
                        scrollNativeGesture={scrollNativeGesture}
                      />
                    ) : null}
                  </View>
                ))}
              </View>
            ))}
          </View>

          {showDragHint ? (
            <Text style={[styles.dragHintRow, { color: dragHintColor }]}>
              Drag tiles into the grid, or tap to fill
            </Text>
          ) : null}

          {showClearButton ? (
            <View style={styles.actionsRow}>
              <Pressable
                style={[
                  styles.clearButton,
                  {
                    backgroundColor: actionButton.backgroundColor,
                    borderColor: actionButton.borderColor,
                  },
                  disabled && styles.circleButtonDisabled,
                ]}
                disabled={disabled}
                onPress={onClearAll}
                accessibilityRole="button"
                accessibilityLabel="Clear"
              >
                <Text style={[styles.clearButtonText, { color: actionButton.textColor }]}>
                  CLEAR
                </Text>
              </Pressable>
            </View>
          ) : null}


        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 20,
    overflow: "visible",
    zIndex: 1,
  },
  wrapCompact: {
    gap: 14,
  },
  wrapSmall: {
    gap: 12,
  },
  gridSection: {
    gap: 10,
    alignItems: "center",
  },
  gridSectionSmall: {
    gap: 8,
  },
  slotRow: {
    flexDirection: "row",
    flexWrap: "nowrap",
    justifyContent: "center",
    maxWidth: "100%",
  },
  wordGroup: {
    flexDirection: "row",
    flexWrap: "nowrap",
    alignItems: "center",
  },
  slotHitArea: {
    alignItems: "center",
    justifyContent: "center",
  },
  slot: {
    borderRadius: UI.quiz.tileRadius + 2,
    borderWidth: 2,
    borderColor: UI.quiz.slotBorder,
    backgroundColor: UI.quiz.slotBg,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 2,
  },
  slotLocked: {
    borderColor: "#22C55E",
    backgroundColor: "rgba(34, 197, 94, 0.2)",
    shadowColor: "#4ADE80",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.85,
    shadowRadius: 8,
    elevation: 6,
  },
  tileBank: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 14,
    overflow: "visible",
    zIndex: 2,
  },
  tileBankSmall: {
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 2,
    borderRadius: 12,
  },
  tileRow: {
    flexDirection: "row",
    flexWrap: "nowrap",
    justifyContent: "center",
    maxWidth: "100%",
    overflow: "visible",
    zIndex: 2,
  },
  tile: {
    borderRadius: UI.quiz.tileRadius,
    backgroundColor: UI.quiz.tileBg,
    borderWidth: 2,
    borderColor: UI.quiz.tileBorder,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  tileLetter: {
    color: UI.quiz.tileText,
    fontWeight: "900",
    fontSize: 22,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 8,
    minHeight: 40,
  },
  circleButtonDisabled: {
    opacity: 0.72,
  },
  clearButton: {
    borderRadius: 8,
    borderWidth: 2,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 64,
    alignItems: "center",
  },
  clearButtonText: {
    fontWeight: "900",
    fontSize: 13,
    letterSpacing: 0.4,
  },
  dragHintRow: {
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 15,
    paddingHorizontal: 4,
  },
});
