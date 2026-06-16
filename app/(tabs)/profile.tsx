// app/(tabs)/profile.tsx
import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, ActivityIndicator, Image, KeyboardAvoidingView, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../../lib/firebase';
import { useAppDispatch, useAppSelector } from '../../hooks/hooks';
import { logoutUser, updateUserName, updateUserPhoto, changeUserPassword } from '../../store/authSlice';
import { clearTasks } from '../../store/tasksSlice';
import { clearNotes } from '../../store/notesSlice';
import { Colors, Spacing, Radius } from '../../constants/theme';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user } = useAppSelector((s) => s.auth);
  const { tasks } = useAppSelector((s) => s.tasks);
  const { notes } = useAppSelector((s) => s.notes);

  const [nameModal, setNameModal] = useState(false);
  const [pwModal, setPwModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const displayName = user?.name || 'User';
  const completed = tasks.filter((t) => t.completed);
  const joinDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'N/A';

  const handlePickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission Denied'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (!result.canceled) {
      setUploading(true);
      try {
        const uri = result.assets[0].uri;
        const blob = await (await fetch(uri)).blob();
        const storageRef = ref(storage, `profile_photos/${user!.uid}`);
        await uploadBytes(storageRef, blob);
        const url = await getDownloadURL(storageRef);
        await dispatch(updateUserPhoto({ uid: user!.uid, photoURL: url }));
        Alert.alert('Success', 'Photo updated!');
      } catch (e: any) { Alert.alert('Error', e.message); }
      finally { setUploading(false); }
    }
  };

  const handleSaveName = async () => {
    if (!newName.trim()) return;
    setSaving(true);
    const r = await dispatch(updateUserName({ uid: user!.uid, name: newName.trim() }));
    setSaving(false);
    if (updateUserName.fulfilled.match(r)) { setNameModal(false); Alert.alert('Updated', 'Display name changed.'); }
    else Alert.alert('Error', r.payload as string);
  };

  const handleChangePw = async () => {
    if (!currentPw || !newPw) { Alert.alert('Error', 'All fields required.'); return; }
    if (newPw.length < 6) { Alert.alert('Error', 'Min 6 characters.'); return; }
    if (newPw !== confirmPw) { Alert.alert('Error', 'Passwords do not match.'); return; }
    setSaving(true);
    const r = await dispatch(changeUserPassword({ currentPassword: currentPw, newPassword: newPw }));
    setSaving(false);
    if (changeUserPassword.fulfilled.match(r)) { setPwModal(false); setCurrentPw(''); setNewPw(''); setConfirmPw(''); Alert.alert('Updated', 'Password changed.'); }
    else Alert.alert('Error', r.payload as string);
  };

  const handleLogout = async () => {
    const confirmed = Platform.OS === 'web'
      ? window.confirm('Are you sure you want to sign out?')
      : await new Promise<boolean>((resolve) =>
          Alert.alert('Sign out', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
            { text: 'Sign out', style: 'destructive', onPress: () => resolve(true) },
          ])
        );
    if (!confirmed) return;
    dispatch(clearTasks());
    dispatch(clearNotes());
    await dispatch(logoutUser());
    router.replace('/auth/landing');
  };

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>

      {/* Profile card */}
      <View style={s.profileCard}>
        <TouchableOpacity onPress={handlePickPhoto} style={s.avatarWrap} disabled={uploading}>
          {user?.photoURL
            ? <Image source={{ uri: user.photoURL }} style={s.avatar} />
            : <View style={s.avatarPlaceholder}><Text style={s.avatarLetter}>{displayName.charAt(0).toUpperCase()}</Text></View>
          }
          {uploading
            ? <View style={s.avatarBadge}><ActivityIndicator size="small" color="#fff" /></View>
            : <View style={s.avatarBadge}><Ionicons name="camera-outline" size={12} color="#fff" /></View>
          }
        </TouchableOpacity>
        <View style={s.profileInfo}>
          <Text style={s.profileName}>{displayName}</Text>
          <Text style={s.profileEmail}>{user?.email}</Text>
          <View style={s.joinRow}>
            <Ionicons name="calendar-outline" size={12} color={Colors.textMuted} />
            <Text style={s.joinText}>Joined {joinDate}</Text>
          </View>
        </View>
      </View>

      {/* Stats — contribution-style */}
      <View style={s.statsCard}>
        <Text style={s.statsTitle}>Activity overview</Text>
        <View style={s.statsRow}>
          {[
            { label: 'Total tasks',  value: tasks.length,     icon: 'checkbox-outline' },
            { label: 'Completed',    value: completed.length, icon: 'checkmark-circle-outline' },
            { label: 'Notes',        value: notes.length,     icon: 'document-text-outline' },
            { label: 'Pending',      value: tasks.filter(t => !t.completed).length, icon: 'time-outline' },
          ].map((st) => (
            <View key={st.label} style={s.statBox}>
              <Ionicons name={st.icon as any} size={16} color={Colors.success} />
              <Text style={s.statVal}>{st.value}</Text>
              <Text style={s.statLabel}>{st.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Settings */}
      <View style={s.settingsCard}>
        <View style={s.settingsHeader}>
          <Text style={s.settingsTitle}>Account settings</Text>
        </View>
        {[
          { icon: 'person-outline',      label: 'Change display name', onPress: () => { setNewName(displayName); setNameModal(true); } },
          { icon: 'lock-closed-outline', label: 'Change password',     onPress: () => setPwModal(true) },
          { icon: 'image-outline',       label: 'Update profile photo', onPress: handlePickPhoto },
        ].map((item, i, arr) => (
          <TouchableOpacity key={item.label} style={[s.settingsRow, i < arr.length - 1 && s.settingsRowBorder]} onPress={item.onPress}>
            <View style={s.settingsIcon}>
              <Ionicons name={item.icon as any} size={16} color={Colors.textSecondary} />
            </View>
            <Text style={s.settingsLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Danger zone */}
      <View style={s.dangerCard}>
        <View style={s.dangerHeader}>
          <Ionicons name="warning-outline" size={14} color={Colors.error} />
          <Text style={s.dangerTitle}>Danger zone</Text>
        </View>
        <View style={s.dangerRow}>
          <View style={s.dangerInfo}>
            <Text style={s.dangerLabel}>Sign out of WorkHive</Text>
            <Text style={s.dangerSub}>You will need to sign in again to access your data.</Text>
          </View>
          <TouchableOpacity style={s.dangerBtn} onPress={handleLogout}>
            <Text style={s.dangerBtnText}>Sign out</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Edit name modal */}
      <Modal visible={nameModal} transparent animationType="fade">
        <View style={s.overlay}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Change display name</Text>
            <TextInput style={s.modalInput} value={newName} onChangeText={setNewName} placeholder="Your name" placeholderTextColor={Colors.textMuted} />
            <View style={s.modalBtns}>
              <TouchableOpacity style={s.modalCancel} onPress={() => setNameModal(false)}><Text style={s.modalCancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={s.modalSave} onPress={handleSaveName} disabled={saving}>
                {saving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.modalSaveText}>Save</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Change password modal */}
      <Modal visible={pwModal} transparent animationType="fade">
        <KeyboardAvoidingView style={s.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Change password</Text>
            {[
              { placeholder: 'Current password', value: currentPw, onChange: setCurrentPw },
              { placeholder: 'New password (min 6)', value: newPw, onChange: setNewPw },
              { placeholder: 'Confirm new password', value: confirmPw, onChange: setConfirmPw },
            ].map((f, i) => (
              <TextInput key={i} style={s.modalInput} value={f.value} onChangeText={f.onChange} placeholder={f.placeholder} placeholderTextColor={Colors.textMuted} secureTextEntry />
            ))}
            <View style={s.modalBtns}>
              <TouchableOpacity style={s.modalCancel} onPress={() => { setPwModal(false); setCurrentPw(''); setNewPw(''); setConfirmPw(''); }}>
                <Text style={s.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.modalSave} onPress={handleChangePw} disabled={saving}>
                {saving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.modalSaveText}>Update</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.md, paddingBottom: 80 },
  profileCard: { backgroundColor: Colors.bgSecondary, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.lg, padding: Spacing.lg, flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.md, alignItems: 'flex-start' },
  avatarWrap: { position: 'relative' },
  avatar: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: Colors.border },
  avatarPlaceholder: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.bgOverlay, borderWidth: 2, borderColor: Colors.border, justifyContent: 'center', alignItems: 'center' },
  avatarLetter: { color: Colors.textPrimary, fontSize: 30, fontWeight: '700' },
  avatarBadge: { position: 'absolute', bottom: 0, right: 0, width: 22, height: 22, borderRadius: 11, backgroundColor: Colors.bgOverlay, borderWidth: 2, borderColor: Colors.bgSecondary, justifyContent: 'center', alignItems: 'center' },
  profileInfo: { flex: 1, gap: 4 },
  profileName: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  profileEmail: { fontSize: 13, color: Colors.textMuted },
  joinRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  joinText: { fontSize: 12, color: Colors.textMuted },
  statsCard: { backgroundColor: Colors.bgSecondary, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.md },
  statsTitle: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: Spacing.sm },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  statBox: { flex: 1, minWidth: '45%', backgroundColor: Colors.bgTertiary, borderRadius: Radius.md, padding: Spacing.sm, alignItems: 'center', gap: 4, borderWidth: 1, borderColor: Colors.border },
  statVal: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary, fontFamily: 'monospace' },
  statLabel: { fontSize: 11, color: Colors.textMuted, textAlign: 'center' },
  settingsCard: { backgroundColor: Colors.bgSecondary, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.lg, overflow: 'hidden', marginBottom: Spacing.md },
  settingsHeader: { padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  settingsTitle: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  settingsRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.md },
  settingsRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  settingsIcon: { width: 32, height: 32, borderRadius: Radius.md, backgroundColor: Colors.bgTertiary, justifyContent: 'center', alignItems: 'center' },
  settingsLabel: { flex: 1, fontSize: 14, color: Colors.textPrimary },
  dangerCard: { backgroundColor: Colors.bgSecondary, borderWidth: 1, borderColor: Colors.error + '55', borderRadius: Radius.lg, overflow: 'hidden' },
  dangerHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.error + '33' },
  dangerTitle: { fontSize: 13, fontWeight: '600', color: Colors.error },
  dangerRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.md },
  dangerInfo: { flex: 1 },
  dangerLabel: { fontSize: 14, color: Colors.textPrimary, fontWeight: '500' },
  dangerSub: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  dangerBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.error + '88', backgroundColor: Colors.errorBg },
  dangerBtnText: { fontSize: 13, color: Colors.error, fontWeight: '600' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg },
  modalCard: { backgroundColor: Colors.bgSecondary, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.lg, padding: Spacing.lg, width: '100%' },
  modalTitle: { fontSize: 18, fontWeight: '600', color: Colors.textPrimary, marginBottom: Spacing.md },
  modalInput: { backgroundColor: Colors.bg, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: Spacing.sm, paddingVertical: 10, fontSize: 14, color: Colors.textPrimary, marginBottom: Spacing.sm },
  modalBtns: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.xs },
  modalCancel: { flex: 1, paddingVertical: 11, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  modalCancelText: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },
  modalSave: { flex: 1, paddingVertical: 11, borderRadius: Radius.md, backgroundColor: Colors.primary, alignItems: 'center', borderWidth: 1, borderColor: Colors.primaryLight + '55' },
  modalSaveText: { fontSize: 14, color: '#fff', fontWeight: '600' },
});
