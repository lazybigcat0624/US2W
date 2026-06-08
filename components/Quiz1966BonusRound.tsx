import { get1966BonusPacks } from "@/constants/quizzes";
import { QuizPackId } from "@/constants/types";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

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

  return (
    <ScrollView
      style={styles.wrap}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.headline}>More 1966 Glory?</Text>
      <Text style={styles.scoreLine}>{totalScore.toLocaleString()} pts this run</Text>
      <View style={styles.cards}>
        {packs.map((pack) => {
          const id = pack.id as Exclude<QuizPackId, "main">;
          const copy = CARD_COPY[id];
          return (
            <View key={pack.id} style={styles.card}>
              <Text style={styles.cardEmoji}>{pack.emoji}</Text>
              <Text style={styles.cardTitle}>{copy.title}</Text>
              <Text style={styles.cardSubtitle}>{copy.subtitle}</Text>
              <Pressable
                style={styles.playButton}
                onPress={() =>
                  router.push(`/quiz/1966?pack=${PACK_ROUTES[id]}` as never)
                }
              >
                <Text style={styles.playButtonText}>Play Bonus</Text>
              </Pressable>
            </View>
          );
        })}
      </View>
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
    color: "#FFD700",
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
  },
  scoreLine: {
    color: "#E2E8F0",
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
    backgroundColor: "#2D2118",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#FBBF24",
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  cardEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  cardTitle: {
    color: "#FFD700",
    fontSize: 17,
    fontWeight: "900",
    textAlign: "center",
  },
  cardSubtitle: {
    marginTop: 2,
    color: "#CBD5E1",
    fontSize: 13,
    textAlign: "center",
  },
  playButton: {
    marginTop: 12,
    backgroundColor: "#FBBF24",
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
  secondaryActions: {
    gap: 8,
    marginTop: 8,
  },
  secondaryButton: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 215, 0, 0.5)",
    paddingVertical: 10,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#FFD700",
    fontSize: 14,
    fontWeight: "700",
  },
});
