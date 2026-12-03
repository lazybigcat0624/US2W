import { getBonusPacks } from "@/constants/quizzes";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function Quiz1966BonusRow() {
  const router = useRouter();
  const packs = getBonusPacks(1966);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>1966 bonus quizzes</Text>
      <View style={styles.row}>
        {packs.map((pack) => (
          <Pressable
            key={pack.id}
            style={styles.chip}
            onPress={() =>
              router.push(`/quiz/1966?pack=${pack.id}` as never)
            }
          >
            <Text style={styles.chipEmoji}>{pack.emoji}</Text>
            <Text style={styles.chipTitle}>{pack.title.replace(" bonus", "")}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 12,
  },
  label: {
    fontSize: 10,
    fontWeight: "800",
    color: "rgba(251, 191, 36, 0.95)",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flex: 1,
    minWidth: "30%",
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.45)",
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  chipEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  chipTitle: {
    fontSize: 10,
    fontWeight: "800",
    color: "#FFFFFF",
    textAlign: "center",
  },
});
