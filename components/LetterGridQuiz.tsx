import { LetterSlot, LetterTile } from "@/constants/types";
import { QUIZ_ACTION_BUTTON } from "@/constants/quizThemes";
import type { QuizButtonTheme } from "@/constants/quizThemes";
import { answerToRows } from "@/utils/letterQuiz";
import { useScreenLayout } from "@/utils/responsive";
import { useCallback, useMemo, useRef } from "react";
import { LayoutRectangle, Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

type SlotLayout = LayoutRectangle & { index: number };

type LetterGridQuizProps = {
  answer: string;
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
  clueLabel?: string;
  showWatchAdForClue?: boolean;
  watchAdForClueDisabled?: boolean;
  watchAdForClueLabel?: string;
  showDragHint?: boolean;
  dragHintColor?: string;
  tileBankBackground?: string;
  actionButtonTheme?: QuizButtonTheme;
  onPlaceTile: (tileId: string, slotIndex: number) => void;
  onPlaceTileFirstEmpty: (tileId: string) => void;
  onRemoveFromSlot: (slotIndex: number) => void;
  onClearAll: () => void;
  onRevealClue?: () => void;
  onWatchAdForClue?: () => void;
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

  return (
    <View style={[styles.tile, style]}>
      <Text style={[styles.tileLetter, { fontSize: letterSize }]}>{letter}</Text>
    </View>
  );
}

type AnswerSlotProps = {
  slot: LetterSlot;
  slotSize: number;
  disabled?: boolean;
  onRemoveFromSlot: (slotIndex: number) => void;
  onMeasure: (index: number, layout: LayoutRectangle) => void;
};

function AnswerSlot({ slot, slotSize, disabled, onRemoveFromSlot, onMeasure }: AnswerSlotProps) {
  const isLocked = Boolean(slot.locked);
  const slotRef = useRef<View>(null);

  return (
    <View
      ref={slotRef}
      onLayout={() => {
        slotRef.current?.measureInWindow((x, y, width, height) => {
          onMeasure(slot.index, { x, y, width, height });
        });
      }}
    >
      <Pressable
        disabled={disabled || isLocked || slot.letter === null}
        onPress={() => onRemoveFromSlot(slot.index)}
        style={[
          styles.slot,
          { width: slotSize, height: slotSize },
          slot.letter ? styles.slotFilled : null,
          isLocked ? styles.slotLocked : null,
        ]}
      >
        {slot.letter ? (
          <ScrabbleTileFace
            letter={slot.letter}
            style={{ width: slotSize - 2, height: slotSize - 2 }}
          />
        ) : null}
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
};

function DraggableTile({ tile, tileSize, disabled, onDrop, onTap }: DraggableTileProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const zIndex = useSharedValue(1);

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
    });

  const tap = Gesture.Tap()
    .enabled(!disabled)
    .onEnd(() => {
      runOnJS(onTap)(tile.id);
    });

  const composed = Gesture.Simultaneous(pan, tap);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    zIndex: zIndex.value,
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
  slots,
  allTiles,
  availableTiles,
  disabled = false,
  collapseInput = false,
  showClearButton = false,
  showClueButton = false,
  clueDisabled = false,
  clueLabel = "CLUE",
  showWatchAdForClue = false,
  watchAdForClueDisabled = false,
  watchAdForClueLabel = "Watch ad for clue",
  showDragHint = false,
  dragHintColor = "#E2E8F0",
  tileBankBackground = "rgba(15, 23, 42, 0.35)",
  actionButtonTheme,
  onPlaceTile,
  onPlaceTileFirstEmpty,
  onRemoveFromSlot,
  onClearAll,
  onRevealClue,
  onWatchAdForClue,
}: LetterGridQuizProps) {
  const { width: screenWidth, height: screenHeight, isSmallPhone } = useScreenLayout();
  const rows = answerToRows(answer, screenWidth, screenHeight);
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
  const maxAnswerRowLength = Math.max(...rows.map((row) => row.length), 1);
  const maxTileBankRowLength = Math.max(
    ...tileBankRows.map((row) => row.length),
    1,
  );
  const maxRowLength = Math.max(maxAnswerRowLength, maxTileBankRowLength);
  const horizontalPadding = isSmallPhone ? 28 : 48;
  const tileBankPadding = isSmallPhone ? 4 : 8;
  const tileGap = isSmallPhone ? 4 : 8;
  const slotGap = isSmallPhone ? 4 : 6;
  const maxSlotSize = isSmallPhone ? 36 : 44;
  const minSlotSize = isSmallPhone ? 24 : 28;
  const slotSize = Math.min(
    maxSlotSize,
    Math.max(
      minSlotSize,
      Math.floor(
        (screenWidth -
          horizontalPadding -
          tileBankPadding -
          (maxRowLength - 1) * tileGap) /
        maxRowLength,
      ),
    ),
  );
  const tileSize = slotSize - 2;
  const slotLayouts = useRef<SlotLayout[]>([]);
  const availableTileIds = useMemo(
    () => new Set(availableTiles.map((tile) => tile.id)),
    [availableTiles],
  );

  const registerSlotLayout = useCallback((index: number, layout: LayoutRectangle) => {
    slotLayouts.current[index] = { ...layout, index };
  }, []);

  const findSlotAtPoint = useCallback((x: number, y: number) => {
    return slotLayouts.current.find(
      (layout) =>
        layout &&
        x >= layout.x &&
        x <= layout.x + layout.width &&
        y >= layout.y &&
        y <= layout.y + layout.height,
    );
  }, []);

  const handleDrop = useCallback(
    (tileId: string, x: number, y: number) => {
      const target = findSlotAtPoint(x, y);
      if (target) {
        onPlaceTile(tileId, target.index);
        return;
      }
      onPlaceTileFirstEmpty(tileId);
    },
    [findSlotAtPoint, onPlaceTile, onPlaceTileFirstEmpty],
  );

  let slotCursor = 0;

  const isCompact = isSmallPhone || rows.length >= 2 || tileBankRows.length >= 2;
  const actionButton = actionButtonTheme ?? QUIZ_ACTION_BUTTON;
  const actionButtonStyle = {
    backgroundColor: actionButton.backgroundColor,
    borderColor: actionButton.borderColor,
  };
  const actionButtonTextStyle = {
    color: actionButton.textColor,
  };

  return (
    <View style={[styles.wrap, isCompact && styles.wrapCompact, isSmallPhone && styles.wrapSmall]}>
      <View style={[styles.gridSection, isSmallPhone && styles.gridSectionSmall]}>
        {rows.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={[styles.slotRow, { gap: slotGap }]}>
            {row.map(() => {
              const slotIndex = slotCursor;
              slotCursor += 1;

              return (
                <AnswerSlot
                  key={`slot-${slotIndex}`}
                  slot={slots[slotIndex]}
                  slotSize={slotSize}
                  disabled={disabled}
                  onRemoveFromSlot={onRemoveFromSlot}
                  onMeasure={registerSlotLayout}
                />
              );
            })}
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
                  <View key={tile.id} style={{ width: tileSize, height: tileSize }}>
                    {availableTileIds.has(tile.id) ? (
                      <DraggableTile
                        tile={tile}
                        disabled={disabled}
                        tileSize={tileSize}
                        onDrop={handleDrop}
                        onTap={onPlaceTileFirstEmpty}
                      />
                    ) : null}
                  </View>
                ))}
              </View>
            ))}
          </View>

          <View style={styles.actionsRow}>
            {showClearButton ? (
              <Pressable
                style={[
                  styles.actionButton,
                  actionButtonStyle,
                  disabled && styles.actionButtonDisabled,
                ]}
                disabled={disabled}
                onPress={onClearAll}
              >
                <Text style={[styles.actionButtonText, actionButtonTextStyle]}>CLEAR</Text>
              </Pressable>
            ) : (
              <View style={styles.actionSideSlot} />
            )}
            <View style={styles.actionCenterSlot}>
              {showWatchAdForClue ? (
                <Pressable
                  style={[
                    styles.watchAdButton,
                    (disabled || watchAdForClueDisabled) && styles.actionButtonDisabled,
                  ]}
                  disabled={disabled || watchAdForClueDisabled}
                  onPress={onWatchAdForClue}
                >
                  <Text style={styles.watchAdButtonText}>{watchAdForClueLabel}</Text>
                </Pressable>
              ) : showDragHint ? (
                <Text style={[styles.dragHint, { color: dragHintColor }]}>
                  Drag tiles into the grid, or tap to fill
                </Text>
              ) : null}
            </View>
            {showClueButton ? (
              <Pressable
                style={[
                  styles.actionButton,
                  actionButtonStyle,
                  (disabled || clueDisabled) && styles.actionButtonDisabled,
                ]}
                disabled={disabled || clueDisabled}
                onPress={onRevealClue}
              >
                <Text style={[styles.actionButtonText, actionButtonTextStyle]}>{clueLabel}</Text>
              </Pressable>
            ) : (
              <View style={styles.actionSideSlot} />
            )}
          </View>


        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 16,
  },
  wrapCompact: {
    gap: 10,
  },
  wrapSmall: {
    gap: 8,
  },
  gridSection: {
    gap: 8,
    alignItems: "center",
  },
  gridSectionSmall: {
    gap: 6,
  },
  slotRow: {
    flexDirection: "row",
    flexWrap: "nowrap",
    justifyContent: "center",
    maxWidth: "100%",
  },
  slot: {
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#8B6914",
    backgroundColor: "#D4A574",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 2,
  },
  slotFilled: {
    backgroundColor: "transparent",
    borderColor: "transparent",
    padding: 0,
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
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 14,
  },
  tileBankSmall: {
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 2,
    borderRadius: 12,
  },
  tileRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    maxWidth: "100%",
  },
  tile: {
    borderRadius: 6,
    backgroundColor: "#F5E6C8",
    borderWidth: 2,
    borderColor: "#8B6914",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  tileLetter: {
    color: "#0F172A",
    fontWeight: "900",
    fontSize: 22,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  actionSideSlot: {
    width: 64,
  },
  actionCenterSlot: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  actionButton: {
    borderRadius: 8,
    borderWidth: 2,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 64,
    alignItems: "center",
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionButtonText: {
    fontWeight: "900",
    fontSize: 14,
    letterSpacing: 0.4,
  },
  dragHint: {
    color: "#E2E8F0",
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },
  watchAdButton: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#F59E0B",
    backgroundColor: "rgba(245, 158, 11, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 8,
    maxWidth: "100%",
    alignItems: "center",
  },
  watchAdButtonText: {
    color: "#FCD34D",
    fontWeight: "800",
    fontSize: 12,
    textAlign: "center",
  },
});
