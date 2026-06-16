// app/auth/register.tsx
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Colors, Radius, Spacing } from "../../constants/theme";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { clearError, registerUser } from "../../store/authSlice";

export default function RegisterScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((s) => s.auth);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Name is required";
    if (!email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Invalid email format";
    if (password.length < 6) e.password = "Minimum 6 characters";
    if (password !== confirm) e.confirm = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    dispatch(clearError());
    const result = await dispatch(
      registerUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      }),
    );
    if (registerUser.fulfilled.match(result)) router.replace("/(tabs)");
  };

  const fields = [
    {
      key: "name",
      label: "Full name",
      value: name,
      setter: setName,
      placeholder: "Name",
      icon: "person-outline" as const,
      autoCapitalize: "words" as const,
    },
    {
      key: "email",
      label: "Email address",
      value: email,
      setter: setEmail,
      placeholder: "you@catsu.edu.ph",
      icon: "mail-outline" as const,
      autoCapitalize: "none" as const,
      keyboard: "email-address" as const,
    },
    {
      key: "password",
      label: "Password",
      value: password,
      setter: setPassword,
      placeholder: "Min. 6 characters",
      icon: "lock-closed-outline" as const,
      secure: true,
    },
    {
      key: "confirm",
      label: "Confirm password",
      value: confirm,
      setter: setConfirm,
      placeholder: "Repeat password",
      icon: "lock-closed-outline" as const,
      secure: true,
    },
  ];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={s.topBar}>
          <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
            <Ionicons
              name="arrow-back"
              size={18}
              color={Colors.textSecondary}
            />
            <Text style={s.backText}>Back</Text>
          </TouchableOpacity>
        </View>

        <View style={s.logoWrap}>
          <View style={s.logoBox}>
            <Ionicons
              name="git-network-outline"
              size={32}
              color={Colors.textPrimary}
            />
          </View>
          <Text style={s.pageTitle}>Create your account</Text>
        </View>

        {error && (
          <View style={s.errorBox}>
            <Ionicons
              name="alert-circle-outline"
              size={14}
              color={Colors.error}
            />
            <Text style={s.errorText}>{error}</Text>
          </View>
        )}

        <View style={s.card}>
          {fields.map((f) => (
            <View key={f.key} style={s.field}>
              <Text style={s.label}>{f.label}</Text>
              <View style={[s.inputWrap, errors[f.key] && s.inputError]}>
                <Ionicons
                  name={f.icon}
                  size={15}
                  color={Colors.textMuted}
                  style={{ marginHorizontal: 4 }}
                />
                <TextInput
                  style={s.input}
                  value={f.value}
                  onChangeText={f.setter}
                  placeholder={f.placeholder}
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry={f.secure && !showPw}
                  keyboardType={(f as any).keyboard || "default"}
                  autoCapitalize={f.autoCapitalize || "none"}
                />
                {f.secure && (
                  <TouchableOpacity
                    onPress={() => setShowPw(!showPw)}
                    style={{ padding: 6 }}
                  >
                    <Ionicons
                      name={showPw ? "eye-off-outline" : "eye-outline"}
                      size={15}
                      color={Colors.textMuted}
                    />
                  </TouchableOpacity>
                )}
              </View>
              {errors[f.key] && (
                <View style={s.fieldError}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={12}
                    color={Colors.error}
                  />
                  <Text style={s.fieldErrorText}>{errors[f.key]}</Text>
                </View>
              )}
            </View>
          ))}

          <View style={s.termsRow}>
            <Ionicons
              name="information-circle-outline"
              size={13}
              color={Colors.textMuted}
            />
            <Text style={s.termsText}>
              By creating an account, you agree to the Terms of Service and
              Privacy Policy.
            </Text>
          </View>

          <TouchableOpacity
            style={[s.btnPrimary, isLoading && { opacity: 0.7 }]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="person-add-outline" size={15} color="#fff" />
                <Text style={s.btnPrimaryText}>Create account</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={s.signinCard}>
          <Text style={s.signinText}>
            Already have an account?{" "}
            <Text
              style={s.signinLink}
              onPress={() => router.push("/auth/login")}
            >
              Sign in →
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  scroll: { flexGrow: 1, padding: Spacing.lg, paddingBottom: 40 },
  topBar: { paddingTop: Spacing.md, marginBottom: Spacing.lg },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
  },
  backText: { fontSize: 14, color: Colors.textSecondary },
  logoWrap: { alignItems: "center", marginBottom: Spacing.lg, gap: Spacing.sm },
  logoBox: {
    width: 56,
    height: 56,
    borderRadius: Radius.lg,
    backgroundColor: Colors.bgSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  pageTitle: { fontSize: 20, fontWeight: "600", color: Colors.textPrimary },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.errorBg,
    borderWidth: 1,
    borderColor: Colors.error + "55",
    borderRadius: Radius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  errorText: { fontSize: 13, color: Colors.error, flex: 1 },
  card: {
    backgroundColor: Colors.bgSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  field: { marginBottom: Spacing.md },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.xs,
  },
  inputError: { borderColor: Colors.error + "88" },
  input: {
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  fieldError: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  fieldErrorText: { fontSize: 12, color: Colors.error },
  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    backgroundColor: Colors.bgTertiary,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  termsText: { fontSize: 12, color: Colors.textMuted, flex: 1, lineHeight: 18 },
  btnPrimary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.primaryLight + "55",
  },
  btnPrimaryText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  signinCard: {
    backgroundColor: Colors.bgSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: "center",
  },
  signinText: { fontSize: 14, color: Colors.textSecondary },
  signinLink: { color: Colors.accentLight, fontWeight: "500" },
});
