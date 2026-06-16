// app/auth/login.tsx
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../hooks/hooks';
import { loginUser, clearError } from '../../store/authSlice';
import { Colors, Spacing, Radius, Shadow } from '../../constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((s) => s.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return;
    dispatch(clearError());
    const result = await dispatch(loginUser({ email: email.trim().toLowerCase(), password }));
    if (loginUser.fulfilled.match(result)) router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: Colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        {/* Top bar */}
        <View style={s.topBar}>
          <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={18} color={Colors.textSecondary} />
            <Text style={s.backText}>Back</Text>
          </TouchableOpacity>
        </View>

        {/* Logo */}
        <View style={s.logoWrap}>
          <View style={s.logoBox}>
            <Ionicons name="git-network-outline" size={32} color={Colors.textPrimary} />
          </View>
        </View>

        {/* Form card */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Sign in to WorkHive</Text>

          {error && (
            <View style={s.errorBox}>
              <Ionicons name="alert-circle-outline" size={14} color={Colors.error} />
              <Text style={s.errorText}>{error}</Text>
            </View>
          )}

          <View style={s.field}>
            <Text style={s.label}>Username or email address</Text>
            <View style={s.inputWrap}>
              <TextInput style={s.input} value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor={Colors.textMuted} keyboardType="email-address" autoCapitalize="none" />
            </View>
          </View>

          <View style={s.field}>
            <View style={s.labelRow}>
              <Text style={s.label}>Password</Text>
              <TouchableOpacity><Text style={s.forgotLink}>Forgot password?</Text></TouchableOpacity>
            </View>
            <View style={s.inputWrap}>
              <TextInput style={s.input} value={password} onChangeText={setPassword} placeholder="••••••••" placeholderTextColor={Colors.textMuted} secureTextEntry={!showPw} />
              <TouchableOpacity onPress={() => setShowPw(!showPw)} style={s.eyeBtn}>
                <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={16} color={Colors.textMuted} />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={[s.btnPrimary, isLoading && { opacity: 0.7 }]} onPress={handleLogin} disabled={isLoading}>
            {isLoading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnPrimaryText}>Sign in</Text>}
          </TouchableOpacity>
        </View>

        {/* Register link */}
        <View style={s.registerCard}>
          <Text style={s.registerText}>New to WorkHive?{' '}
            <Text style={s.registerLink} onPress={() => router.push('/auth/register')}>Create an account.</Text>
          </Text>
        </View>

        {/* Footer divider */}
        <View style={s.footer}>
          {['Terms', 'Privacy', 'Security', 'Contact'].map((item, i) => (
            <View key={item} style={{ flexDirection: 'row', alignItems: 'center' }}>
              {i > 0 && <Text style={s.divider}>·</Text>}
              <Text style={s.footerLink}>{item}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  scroll: { flexGrow: 1, padding: Spacing.lg, paddingBottom: 40 },
  topBar: { paddingTop: Spacing.md, marginBottom: Spacing.lg },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  backText: { fontSize: 14, color: Colors.textSecondary },
  logoWrap: { alignItems: 'center', marginBottom: Spacing.lg },
  logoBox: { width: 56, height: 56, borderRadius: Radius.lg, backgroundColor: Colors.bgSecondary, borderWidth: 1, borderColor: Colors.border, justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: Colors.bgSecondary, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.lg, padding: Spacing.lg, marginBottom: Spacing.md },
  cardTitle: { fontSize: 20, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center', marginBottom: Spacing.lg },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.errorBg, borderWidth: 1, borderColor: Colors.error + '55', borderRadius: Radius.md, padding: Spacing.sm, marginBottom: Spacing.md },
  errorText: { fontSize: 13, color: Colors.error, flex: 1 },
  field: { marginBottom: Spacing.md },
  label: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, marginBottom: 6 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  forgotLink: { fontSize: 13, color: Colors.accentLight },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.bg, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: Spacing.sm },
  input: { flex: 1, fontSize: 14, color: Colors.textPrimary, paddingVertical: 10, paddingHorizontal: 6 },
  eyeBtn: { padding: 6 },
  btnPrimary: { backgroundColor: Colors.primary, paddingVertical: 12, borderRadius: Radius.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.primaryLight + '55', marginTop: Spacing.xs },
  btnPrimaryText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  registerCard: { backgroundColor: Colors.bgSecondary, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.lg, padding: Spacing.md, alignItems: 'center', marginBottom: Spacing.xl },
  registerText: { fontSize: 14, color: Colors.textSecondary },
  registerLink: { color: Colors.accentLight, fontWeight: '500' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: 4 },
  divider: { color: Colors.textMuted, marginHorizontal: 4 },
  footerLink: { fontSize: 12, color: Colors.textMuted },
});
