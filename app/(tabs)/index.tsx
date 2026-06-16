// app/(tabs)/index.tsx
import { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../hooks/hooks';
import { fetchTasks } from '../../store/tasksSlice';
import { fetchNotes } from '../../store/notesSlice';
import { Colors, Spacing, Radius, Shadow } from '../../constants/theme';
import { Task, Note } from '../../types';
import { format } from 'date-fns';

export default function DashboardScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { tasks } = useAppSelector((s) => s.tasks);
  const { notes } = useAppSelector((s) => s.notes);

  useEffect(() => {
    if (user?.uid) { dispatch(fetchTasks(user.uid)); dispatch(fetchNotes(user.uid)); }
  }, [user?.uid]);

  const pending = tasks.filter((t) => !t.completed);
  const completed = tasks.filter((t) => t.completed);
  const rate = tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0;
  const today = format(new Date(), 'MMM d, yyyy');
  const firstName = (user?.name || 'User').split(' ')[0];

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

      {/* Profile row */}
      <View style={s.profileRow}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{firstName.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={s.profileInfo}>
          <Text style={s.profileName}>{user?.name}</Text>
          <Text style={s.profileSub}>{user?.email}</Text>
        </View>
        <View style={s.dateBadge}>
          <Ionicons name="calendar-outline" size={12} color={Colors.textMuted} />
          <Text style={s.dateText}>{today}</Text>
        </View>
      </View>

      {/* Activity header like GitHub */}
      <View style={s.sectionHeader}>
        <Ionicons name="pulse-outline" size={16} color={Colors.textSecondary} />
        <Text style={s.sectionTitle}>Overview</Text>
      </View>

      {/* Stats */}
      <View style={s.statsRow}>
        {[
          { icon: 'checkbox-outline', label: 'Completed', value: completed.length, color: Colors.success, bg: Colors.successBg },
          { icon: 'time-outline',     label: 'Pending',   value: pending.length,   color: Colors.warning, bg: Colors.warningBg },
          { icon: 'document-text-outline', label: 'Notes', value: notes.length,   color: Colors.accentLight, bg: Colors.accentMuted },
        ].map((st) => (
          <View key={st.label} style={[s.statCard, { borderTopColor: st.color }]}>
            <View style={[s.statIcon, { backgroundColor: st.bg }]}>
              <Ionicons name={st.icon as any} size={16} color={st.color} />
            </View>
            <Text style={s.statValue}>{st.value}</Text>
            <Text style={s.statLabel}>{st.label}</Text>
          </View>
        ))}
      </View>

      {/* Progress bar */}
      {tasks.length > 0 && (
        <View style={s.progressCard}>
          <View style={s.progressTop}>
            <View style={s.progressTitleRow}>
              <Ionicons name="git-commit-outline" size={14} color={Colors.textMuted} />
              <Text style={s.progressTitle}>Task completion</Text>
            </View>
            <Text style={s.progressPct}>{rate}%</Text>
          </View>
          <View style={s.progressBg}>
            <View style={[s.progressFill, { width: `${rate}%` as any }]} />
          </View>
          <Text style={s.progressSub}>{completed.length} of {tasks.length} tasks done</Text>
        </View>
      )}

      {/* Upcoming tasks */}
      <View style={s.sectionHeader}>
        <Ionicons name="checkbox-outline" size={16} color={Colors.textSecondary} />
        <Text style={s.sectionTitle}>Open issues</Text>
        <View style={s.countBadge}><Text style={s.countText}>{pending.length}</Text></View>
        <TouchableOpacity style={s.viewAllBtn} onPress={() => router.push('/(tabs)/tasks')}>
          <Text style={s.viewAllText}>View all</Text>
        </TouchableOpacity>
      </View>

      <View style={s.listCard}>
        {pending.length === 0
          ? <EmptyRow icon="check-circle-outline" text="No open issues — you're all caught up!" />
          : pending.slice(0, 4).map((task, i) => (
              <TaskRow key={task.id} task={task} isLast={i === Math.min(pending.length, 4) - 1} />
            ))
        }
        <TouchableOpacity style={s.newIssueBtn} onPress={() => router.push('/(tabs)/tasks')}>
          <Ionicons name="add" size={14} color={Colors.accentLight} />
          <Text style={s.newIssueText}>New task</Text>
        </TouchableOpacity>
      </View>

      {/* Recent notes */}
      <View style={s.sectionHeader}>
        <Ionicons name="document-text-outline" size={16} color={Colors.textSecondary} />
        <Text style={s.sectionTitle}>Recent notes</Text>
        <TouchableOpacity style={s.viewAllBtn} onPress={() => router.push('/(tabs)/notes')}>
          <Text style={s.viewAllText}>View all</Text>
        </TouchableOpacity>
      </View>

      <View style={s.listCard}>
        {notes.length === 0
          ? <EmptyRow icon="document-outline" text="No notes yet" />
          : notes.slice(0, 2).map((note, i) => (
              <NoteRow key={note.id} note={note} isLast={i === Math.min(notes.length, 2) - 1} />
            ))
        }
        <TouchableOpacity style={s.newIssueBtn} onPress={() => router.push('/(tabs)/notes')}>
          <Ionicons name="add" size={14} color={Colors.accentLight} />
          <Text style={s.newIssueText}>New note</Text>
        </TouchableOpacity>
      </View>

    </ScrollView>
  );
}

function TaskRow({ task, isLast }: { task: Task; isLast: boolean }) {
  const pc = ({ high: Colors.priorityHigh, medium: Colors.priorityMed, low: Colors.priorityLow } as any)[task.priority];
  return (
    <View style={[tr.row, !isLast && tr.rowBorder]}>
      <Ionicons name="ellipse-outline" size={18} color={Colors.success} />
      <View style={tr.info}>
        <Text style={tr.title} numberOfLines={1}>{task.title}</Text>
        <View style={tr.meta}>
          <View style={[tr.label, { backgroundColor: pc + '25', borderColor: pc + '55' }]}>
            <Text style={[tr.labelText, { color: pc }]}>{task.priority}</Text>
          </View>
          {task.deadline && <Text style={tr.deadline}>{task.deadline}</Text>}
        </View>
      </View>
    </View>
  );
}

function NoteRow({ note, isLast }: { note: Note; isLast: boolean }) {
  return (
    <View style={[nr.row, !isLast && nr.rowBorder]}>
      <Ionicons name="file-tray-outline" size={16} color={Colors.textMuted} />
      <View style={nr.info}>
        <Text style={nr.title} numberOfLines={1}>{note.title || 'Untitled'}</Text>
        <Text style={nr.preview} numberOfLines={1}>{note.content || 'No content'}</Text>
      </View>
    </View>
  );
}

function EmptyRow({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={s.emptyRow}>
      <Ionicons name={icon as any} size={20} color={Colors.textMuted} />
      <Text style={s.emptyText}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.md, paddingBottom: 80 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.bgSecondary, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.md },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.bgOverlay, borderWidth: 1, borderColor: Colors.border, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: Colors.textPrimary, fontWeight: '700', fontSize: 17 },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  profileSub: { fontSize: 12, color: Colors.textMuted },
  dateBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.bgTertiary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border },
  dateText: { fontSize: 11, color: Colors.textMuted, fontFamily: 'monospace' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: Spacing.sm, marginTop: Spacing.md },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary, flex: 1 },
  countBadge: { backgroundColor: Colors.bgOverlay, paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border },
  countText: { fontSize: 12, color: Colors.textMuted, fontFamily: 'monospace' },
  viewAllBtn: {},
  viewAllText: { fontSize: 13, color: Colors.accentLight },
  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  statCard: { flex: 1, backgroundColor: Colors.bgSecondary, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.lg, padding: Spacing.sm, alignItems: 'center', gap: 4, borderTopWidth: 2 },
  statIcon: { width: 32, height: 32, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary, fontFamily: 'monospace' },
  statLabel: { fontSize: 11, color: Colors.textMuted },
  progressCard: { backgroundColor: Colors.bgSecondary, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.md },
  progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  progressTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  progressTitle: { fontSize: 13, color: Colors.textSecondary },
  progressPct: { fontSize: 13, fontWeight: '700', color: Colors.success, fontFamily: 'monospace' },
  progressBg: { height: 6, backgroundColor: Colors.bgTertiary, borderRadius: Radius.full, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', backgroundColor: Colors.success, borderRadius: Radius.full },
  progressSub: { fontSize: 12, color: Colors.textMuted },
  listCard: { backgroundColor: Colors.bgSecondary, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.lg, overflow: 'hidden', marginBottom: Spacing.sm },
  emptyRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.md },
  emptyText: { fontSize: 13, color: Colors.textMuted },
  newIssueBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border },
  newIssueText: { fontSize: 13, color: Colors.accentLight },
});
const tr = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, padding: Spacing.md },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  info: { flex: 1 },
  title: { fontSize: 14, color: Colors.textPrimary, fontWeight: '500', marginBottom: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  label: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full, borderWidth: 1 },
  labelText: { fontSize: 11, fontWeight: '500', textTransform: 'capitalize' },
  deadline: { fontSize: 12, color: Colors.textMuted, fontFamily: 'monospace' },
});
const nr = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, padding: Spacing.md },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  info: { flex: 1 },
  title: { fontSize: 14, color: Colors.textPrimary, fontWeight: '500' },
  preview: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
});
