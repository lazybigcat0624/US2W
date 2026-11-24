import { get1966BonusPacks } from "@/constants/quizzes";
import { QuizPackId } from "@/constants/types";
import { Level1PackScores } from "@/utils/quizProgress";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { getLevel1PackScores } from "@/utils/quizProgress";

const PACK_ROUTES: Record<Exclude<QuizPackId, "main">, string> = {
  setbacks: "setbacks",
  pivots: "pivots",
  wins: "wins",
};

const CARD_COPY: Record<
  Exclude<QuizPackId, "main">,
  { title: string; questionCount: string }
> = {
  setbacks: {
    title: "Setbacks & Controversies",
    questionCount: "8 questions",
  },
  pivots: {
    title: "Pivots & Tactics",
    questionCount: "8 questions",
  },
  wins: {
    title: "Wins & Celebrations",
    questionCount: "8 questions",
  },
};

type Quiz1966BonusRoundProps = {
  totalScore: number;
  hasRemovedAds?: boolean;
  onRetryMain: () => void;
  onBackHome: () => void;
};

export default function Quiz1966BonusRound({
  onRetryMain,
  onBackHome,
}: Quiz1966BonusRoundProps) {
  const router = useRouter();
  const packs = get1966BonusPacks();
  const [packScores, setPackScores] = useState<Level1PackScores | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const scores = await getLevel1PackScores();
      if (!active) return;
      setPackScores(scores);
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <ScrollView
      style={styles.wrap}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.headline}>1966 Bonus Quizzes</Text>
      <View style={styles.cards}>
        {packs.map((pack) => {
          const id = pack.id as Exclude<QuizPackId, "main">;
          const copy = CARD_COPY[id];
          const completed = packScores?.[id];
          return (
            <View key={pack.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardEmoji}>{pack.emoji}</Text>
                <View style={styles.cardTitleBlock}>
                  <Text style={styles.cardTitle}>{copy.title}</Text>
                  {completed ? (
                    <Text style={styles.completedBadge}>
                      ✓ {completed.score.toLocaleString()} pts
                    </Text>
                  ) : null}
                </View>
              </View>
              <View style={styles.cardFooter}>
                <Text style={styles.cardMeta}>{copy.questionCount}</Text>
                <Pressable
                  style={styles.playIconButton}
                  accessibilityLabel={completed ? "Play again" : "Play bonus"}
                  onPress={() =>
                    router.push(`/quiz/1966?pack=${PACK_ROUTES[id]}` as never)
                  }
                >
                  <Ionicons name="play" size={20} color="#0F172A" style={styles.playIcon} />
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>

      <Text style={styles.totalHint}>
        Complete all four Level 1 quizzes to unlock your combined score.
      </Text>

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
