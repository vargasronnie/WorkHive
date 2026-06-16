// app/auth/landing.tsx
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors, Radius, Shadow, Spacing } from "../../constants/theme";

export default function LandingScreen() {
  const router = useRouter();
  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.logoRow}>
          <View style={s.logoBox}>
            <Ionicons
              name="git-network-outline"
              size={28}
              color={Colors.textPrimary}
            />
          </View>
          <Text style={s.logoText}>WorkHive</Text>
        </View>
        <View style={s.versionBadge}>
          <Text style={s.versionText}>v1.0.0</Text>
        </View>
      </View>

      {/* Hero */}
      <View style={s.hero}>
        <Text style={s.heroTitle}>Built for{"\n"}productivity.</Text>
        <Text style={s.heroSub}>
          Organize tasks, capture notes, and track your progress — all in one
          place.
        </Text>
        <View style={s.statRow}>
          {[
            {
              icon: "checkmark-circle-outline",
              val: "Tasks",
              color: Colors.success,
            },
            {
              icon: "document-text-outline",
              val: "Notes",
              color: Colors.accentLight,
            },
            {
              icon: "trending-up-outline",
              val: "Stats",
              color: Colors.warning,
            },
          ].map((st) => (
            <View key={st.val} style={s.statChip}>
              <Ionicons name={st.icon as any} size={14} color={st.color} />
              <Text style={[s.statText, { color: st.color }]}>{st.val}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Fake repo card */}
      <View style={s.repoCard}>
        <View style={s.repoHeader}>
          <Ionicons
            name="lock-closed-outline"
            size={14}
            color={Colors.textMuted}
          />
          <Text style={s.repoName}>
            workhive / <Text style={s.repoNameBold}>personal</Text>
          </Text>
          <View style={s.privateTag}>
            <Text style={s.privateText}>Private</Text>
          </View>
        </View>
        <Text style={s.repoDesc}>
          Personal productivity tracker with tasks, notes, and progress
          dashboard.
        </Text>
        <View style={s.repoMeta}>
          {[
            { icon: "ellipse", color: "#3178C6", label: "TypeScript" },
            {
              icon: "star-outline",
              color: Colors.textMuted,
              label: "★ Built with Firebase",
            },
          ].map((m) => (
            <View key={m.label} style={s.metaChip}>
              <Ionicons name={m.icon as any} size={10} color={m.color} />
              <Text style={s.metaText}>{m.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Features list */}
      <View style={s.featureList}>
        {[
          {
            icon: "checkbox-outline",
            label: "Add, edit, complete tasks with priority & deadline",
          },
          {
            icon: "document-text-outline",
            label: "Create and search notes with instant sync",
          },
          {
            icon: "person-outline",
            label: "Secure auth with profile management",
          },
          {
            icon: "stats-chart-outline",
            label: "Dashboard overview with completion stats",
          },
        ].map((f) => (
          <View key={f.label} style={s.featureRow}>
            <Ionicons name={f.icon as any} size={16} color={Colors.success} />
            <Text style={s.featureText}>{f.label}</Text>
          </View>
        ))}
      </View>

      {/* CTAs */}
      <View style={s.cta}>
        <TouchableOpacity
          style={s.btnPrimary}
          onPress={() => router.push("/auth/register")}
          activeOpacity={0.85}
        >
          <Ionicons name="person-add-outline" size={16} color="#fff" />
          <Text style={s.btnPrimaryText}>Create account</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={s.btnSecondary}
          onPress={() => router.push("/auth/login")}
          activeOpacity={0.85}
        >
          <Text style={s.btnSecondaryText}>Sign in</Text>
        </TouchableOpacity>
      </View>

      <Text style={s.footer}>© 2026 WorkHive. All rights reserved.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.lg, paddingBottom: 48 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  logoText: { fontSize: 18, fontWeight: "700", color: Colors.textPrimary },
  versionBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.bgSecondary,
  },
  versionText: {
    fontSize: 12,
    color: Colors.textMuted,
    fontFamily: "monospace",
  },
  hero: { marginBottom: Spacing.xl },
  heroTitle: {
    fontSize: 38,
    fontWeight: "800",
    color: Colors.textPrimary,
    letterSpacing: -1.5,
    lineHeight: 46,
    marginBottom: Spacing.md,
  },
  heroSub: {
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 24,
    marginBottom: Spacing.md,
  },
  statRow: { flexDirection: "row", gap: Spacing.sm },
  statChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: Colors.bgSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statText: { fontSize: 12, fontWeight: "600" },
  repoCard: {
    backgroundColor: Colors.bgSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  repoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  repoName: { fontSize: 14, color: Colors.textSecondary, flex: 1 },
  repoNameBold: { color: Colors.accentLight, fontWeight: "600" },
  privateTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  privateText: { fontSize: 11, color: Colors.textMuted },
  repoDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  repoMeta: { flexDirection: "row", gap: Spacing.md },
  metaChip: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 12, color: Colors.textMuted },
  featureList: {
    backgroundColor: Colors.bgSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
  },
  featureText: {
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  cta: { gap: Spacing.sm, marginBottom: Spacing.lg },
  btnPrimary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.primaryLight + "55",
    ...Shadow.sm,
  },
  btnPrimaryText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  btnSecondary: {
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.bgSecondary,
  },
  btnSecondaryText: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: "500",
  },
  footer: { textAlign: "center", fontSize: 12, color: Colors.textMuted },
});
