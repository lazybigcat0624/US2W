import { BONUS_PACK_COPY, getBonusPackIds } from "@/constants/bonusPacks";
import { BonusPackScores, getBonusPackScores } from "@/utils/quizProgress";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { getQuizQuestions } from "@/constants/quizzes";

type BonusRoundProps = {
  /** Level (World Cup year) whose bonus quizzes to list. */
  year: number;
  onRetryMain: () => void;
  onBackHome: () => void;
};

/** Bonus hub shown after a level's main quiz: its three bonus quizzes. */
export default function BonusRound({ year, onRetryMain, onBackHome }: BonusRoundProps) {
  const router = useRouter();
  const packs = getBonusPackIds(year);
  const [packScores, setPackScores] = useState<BonusPackScores | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const scores = await getBonusPackScores(year);
      if (!active) return;
      setPackScores(scores);
    })();
    return () => {
      active = false;
    };
  }, [year]);

  return (
    <ScrollView
      style={styles.wrap}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.headline}>{year} Bonus Quizzes</Text>
      <View style={styles.cards}>
        {packs.map((pack) => {
          const copy = BONUS_PACK_COPY[pack];
          const questionCount = getQuizQuestions(year, pack).length;
          const completed = packScores?.[pack];
          return (
            <View key={pack} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardEmoji}>{copy.emoji}</Text>
                <View style={styles.cardTitleBlock}>
                  <Text style={styles.cardTitle}>{copy.cardTitle}</Text>
                  {completed ? (
                    <Text style={styles.completedBadge}>
                      ✓ {completed.score.toLocaleString()} pts
                    </Text>
                  ) : null}
                </View>
              </View>
              <View style={styles.cardFooter}>
                <Text style={styles.cardMeta}>{questionCount} questions</Text>
                <Pressable
                  style={styles.playIconButton}
                  accessibilityLabel={completed ? "Play again" : "Play bonus"}
                  onPress={() =>
                    router.push(`/quiz/${year}?pack=${pack}` as never)
                  }
                >
                  <Ionicons name="play" size={20} color="#0F172A" style={styles.playIcon} />
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>

      {year === 1966 ? (
        <Text style={styles.totalHint}>
          Complete all four Level 1 quizzes to unlock your combined score.
        </Text>
      ) : null}

      <View style={styles.secondaryActions}>
        <Pressable style={styles.secondaryButton} onPress={onRetryMain}>
          <Text style={styles.secondaryButtonText}>Retry Main Quiz</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={onBackHome}>
          <Text style={styles.secondaryButtonText}>Back to Level Map</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignSelf: "stretch",
    width: "100%",
  },
  scrollContent: {
    gap: 10,
    paddingBottom: 16,
  },
  headline: {
    color: "#7DD3FC",
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
  },
  cards: {
    gap: 10,
    width: "100%",
  },
  card: {
    backgroundColor: "#0F172A",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#38BDF8",
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  cardEmoji: {
    fontSize: 26,
  },
  cardTitleBlock: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    color: "#BAE6FD",
    fontSize: 16,
    fontWeight: "900",
  },
  completedBadge: {
    color: "#4ADE80",
    fontSize: 12,
    fontWeight: "800",
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  cardMeta: {
    color: "#94A3B8",
    fontSize: 14,
    fontWeight: "700",
  },
  playIconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#38BDF8",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  playIcon: {
    marginLeft: 2,
  },
  totalHint: {
    color: "#94A3B8",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    paddingHorizontal: 8,
  },
  secondaryActions: {
    gap: 8,
    marginTop: 8,
  },
  secondaryButton: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(125, 211, 252, 0.55)",
    paddingVertical: 10,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#7DD3FC",
    fontSize: 14,
    fontWeight: "700",
  },
});
