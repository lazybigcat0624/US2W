import { get1966BonusPacks } from "@/constants/quizzes";
import { QuizPackId } from "@/constants/types";
import { Level1PackScores } from "@/utils/quizProgress";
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
  { title: string; subtitle: string }
> = {
  setbacks: {
    title: "Setbacks & Controversies",
    subtitle: "8 questions · setbacks & controversies",
  },
  pivots: {
    title: "Pivots & Tactics",
    subtitle: "8 questions · tactical pivots",
  },
  wins: {
    title: "Wins & Celebrations",
    subtitle: "8 questions · wins & successes",
  },
};

type Quiz1966BonusRoundProps = {
  totalScore: number;
  hasRemovedAds?: boolean;
  onRetryMain: () => void;
  onBackHome: () => void;
};

export default function Quiz1966BonusRound({
  totalScore,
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
  }, [totalScore]);

  return (
    <ScrollView
      style={styles.wrap}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.headline}>Bonus Quiz</Text>
      <Text style={styles.scoreLine}>{totalScore.toLocaleString()} pts · Main Quiz complete</Text>
      <View style={styles.cards}>
        {packs.map((pack) => {
          const id = pack.id as Exclude<QuizPackId, "main">;
          const copy = CARD_COPY[id];
          const completed = packScores?.[id];
          return (
            <View key={pack.id} style={styles.card}>
              <Text style={styles.cardEmoji}>{pack.emoji}</Text>
              <Text style={styles.cardTitle}>{copy.title}</Text>
              <Text style={styles.cardSubtitle}>{copy.subtitle}</Text>
              {completed ? (
                <Text style={styles.completedBadge}>
                  ✓ {completed.score.toLocaleString()} pts
                </Text>
              ) : null}
              <Pressable
                style={styles.playButton}
                onPress={() =>
                  router.push(`/quiz/1966?pack=${PACK_ROUTES[id]}` as never)
                }
              >
                <Text style={styles.playButtonText}>
                  {completed ? "Play Again" : "Play Bonus"}
                </Text>
              </Pressable>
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
    gap: 12,
    paddingBottom: 8,
  },
  headline: {
    color: "#7DD3FC",
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
  },
  scoreLine: {
    color: "#E0F2FE",
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 4,
  },
  cards: {
    gap: 12,
    width: "100%",
  },
  card: {
    backgroundColor: "#0F172A",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#38BDF8",
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  cardEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  cardTitle: {
    color: "#BAE6FD",
    fontSize: 17,
    fontWeight: "900",
    textAlign: "center",
  },
  cardSubtitle: {
    marginTop: 2,
    color: "#94A3B8",
    fontSize: 13,
    textAlign: "center",
  },
  completedBadge: {
    marginTop: 8,
    color: "#4ADE80",
    fontSize: 13,
    fontWeight: "800",
  },
  playButton: {
    marginTop: 12,
    backgroundColor: "#38BDF8",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 24,
    alignSelf: "stretch",
    alignItems: "center",
  },
  playButtonText: {
    color: "#0F172A",
    fontSize: 15,
    fontWeight: "900",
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
