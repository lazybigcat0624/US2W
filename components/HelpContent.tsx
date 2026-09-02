import { HELP_SECTIONS } from "@/constants/helpContent";
import { StyleSheet, Text, View } from "react-native";

type HelpContentProps = {
  /** Slightly tighter type for modal / small phones. */
  compact?: boolean;
};

export default function HelpContent({ compact = false }: HelpContentProps) {
  return (
    <View style={styles.wrap}>
      {HELP_SECTIONS.map((section) => (
        <View key={section.id} style={[styles.section, compact && styles.sectionCompact]}>
          <Text style={[styles.title, compact && styles.titleCompact]}>{section.title}</Text>
          {section.body.map((paragraph) => (
            <Text
              key={paragraph}
              style={[styles.body, compact && styles.bodyCompact]}
            >
              {paragraph}
            </Text>
          ))}
          {section.bullets?.length ? (
            <View style={styles.bulletList}>
              {section.bullets.map((bullet) => (
                <View key={bullet} style={styles.bulletRow}>
                  <Text style={[styles.bulletMark, compact && styles.bodyCompact]}>•</Text>
                  <Text style={[styles.bulletText, compact && styles.bodyCompact]}>{bullet}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 16,
  },
  section: {
    backgroundColor: "rgba(15, 23, 42, 0.28)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 215, 0, 0.28)",
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 8,
  },
  sectionCompact: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 6,
  },
  title: {
    color: "#FFD700",
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: 0.2,
  },
  titleCompact: {
    fontSize: 16,
  },
  body: {
    color: "#F8FAFC",
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "500",
  },
  bodyCompact: {
    fontSize: 13,
    lineHeight: 19,
  },
  bulletList: {
    gap: 6,
    marginTop: 2,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  bulletMark: {
    color: "#FFD700",
    fontSize: 14,
    fontWeight: "900",
    lineHeight: 21,
  },
  bulletText: {
    flex: 1,
    color: "#E2E8F0",
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "600",
  },
});
