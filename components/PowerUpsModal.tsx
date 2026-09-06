import type { QuizButtonTheme } from "@/constants/quizThemes";
import { POINTS_PER_TOKEN } from "@/utils/playerEconomy";
import {
  canApplyPowerUp,
  isPowerUpUnlocked,
  POWER_UP_DEFS,
  PowerUpId,
} from "@/utils/powerUps";
import { LetterSlot } from "@/constants/types";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

type PowerUpsModalProps = {
  visible: boolean;
  onClose: () => void;
  lifetimePoints: number;
  tokensAvailable: number;
  powerUpUsed: boolean;
  /** True after an ad-granted extra clue — blocks POWER on this question. */
  extraClueUsed?: boolean;
  slots: LetterSlot[];
  answer: string;
  answerRows?: string[];
  disabled?: boolean;
  accentTheme?: QuizButtonTheme;
  onSelect: (id: PowerUpId) => void;
};

export default function PowerUpsModal({
  visible,
  onClose,
  lifetimePoints,
  tokensAvailable,
  powerUpUsed,
  extraClueUsed = false,
  slots,
  answer,
  answerRows,
  disabled = false,
  accentTheme,
  onSelect,
}: PowerUpsModalProps) {
  const borderColor = accentTheme?.borderColor ?? "#FFD700";
  const textColor = accentTheme?.textColor ?? "#FFD700";
  const powerUpContext = { answer, answerRows };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.header}>
            <Text style={styles.title}>POWER</Text>
            <Text style={styles.tokenLine}>
              {tokensAvailable} token{tokensAvailable === 1 ? "" : "s"} · 1 per use
            </Text>
            {powerUpUsed ? (
              <Text style={styles.limitNote}>Already used on this question</Text>
            ) : extraClueUsed ? (
              <Text style={styles.limitNote}>
                Not available after an extra clue on this question
              </Text>
            ) : null}
          </View>

          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {POWER_UP_DEFS.map((def) => {
              const unlocked = isPowerUpUnlocked(def.id, lifetimePoints);
              const usable =
                unlocked &&
                !powerUpUsed &&
                !extraClueUsed &&
                !disabled &&
                tokensAvailable >= 1 &&
                canApplyPowerUp(def.id, slots, powerUpContext, lifetimePoints);

              return (
                <Pressable
                  key={def.id}
                  style={[
                    styles.row,
                    !unlocked && styles.rowLocked,
                    unlocked && !usable && styles.rowDisabled,
                    unlocked && usable && { borderColor },
                  ]}
                  disabled={!usable}
                  onPress={() => {
                    onSelect(def.id);
                    onClose();
                  }}
                >
                  <View style={styles.rowText}>
                    <Text
                      style={[
                        styles.rowLabel,
                        !unlocked && styles.rowLabelLocked,
                        unlocked && usable && { color: textColor },
                      ]}
                    >
                      {def.label}
                    </Text>
                    <Text style={styles.rowDesc}>
                      {unlocked
                        ? def.description
                        : `Unlock at ${def.unlockAt.toLocaleString()} lifetime pts`}
                    </Text>
                  </View>
                  <Text style={[styles.rowMeta, !unlocked && styles.rowLabelLocked]}>
                    {unlocked ? "1⚡" : `${def.unlockAt.toLocaleString()}`}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={styles.footerHint}>
            Earn 1 token every {POINTS_PER_TOKEN} lifetime points. CLUE (+1 Letter) is
            separate and free.
          </Text>

          <Pressable style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Close</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  sheet: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#334155",
    maxHeight: "80%",
    paddingTop: 16,
    paddingBottom: 12,
  },
  header: {
    paddingHorizontal: 16,
    marginBottom: 8,
    gap: 4,
  },
  title: {
    color: "#FFD700",
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 1,
  },
  tokenLine: {
    color: "#E2E8F0",
    fontSize: 13,
    fontWeight: "700",
  },
  limitNote: {
    color: "#FCA5A5",
    fontSize: 12,
    fontWeight: "700",
  },
  list: {
    maxHeight: 360,
  },
  listContent: {
    paddingHorizontal: 12,
    gap: 8,
    paddingVertical: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#475569",
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  rowLocked: {
    opacity: 0.55,
    borderColor: "#334155",
  },
  rowDisabled: {
    opacity: 0.45,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    color: "#F8FAFC",
    fontSize: 15,
    fontWeight: "800",
  },
  rowLabelLocked: {
    color: "#94A3B8",
  },
  rowDesc: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16,
  },
  rowMeta: {
    color: "#FCD34D",
    fontSize: 12,
    fontWeight: "800",
    minWidth: 40,
    textAlign: "right",
  },
  footerHint: {
    color: "#94A3B8",
    fontSize: 11,
    lineHeight: 15,
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 8,
  },
  closeButton: {
    alignSelf: "center",
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  closeButtonText: {
    color: "#E2E8F0",
    fontWeight: "800",
    fontSize: 14,
  },
});
