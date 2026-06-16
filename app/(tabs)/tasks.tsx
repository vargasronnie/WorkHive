// app/(tabs)/tasks.tsx
import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../hooks/hooks';
import { addTask, updateTask, deleteTask, toggleTaskComplete } from '../../store/tasksSlice';
import { Colors, Spacing, Radius } from '../../constants/theme';
import { Task, Priority } from '../../types';

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
const PC: Record<Priority, string> = { low: Colors.priorityLow, medium: Colors.priorityMed, high: Colors.priorityHigh };

export default function TasksScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { tasks, isLoading } = useAppSelector((s) => s.tasks);
  const [tab, setTab] = useState<'open' | 'closed'>('open');
  const [modal, setModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Task | null>(null);
  const [form, setForm] = useState({ title: '', description: '', deadline: '', priority: 'medium' as Priority });

  const open = tasks.filter((t) => !t.completed);
  const closed = tasks.filter((t) => t.completed);
  const list = tab === 'open' ? open : closed;

  const openAdd = () => { setEditTarget(null); setForm({ title: '', description: '', deadline: '', priority: 'medium' }); setModal(true); };
  const openEdit = (t: Task) => { setEditTarget(t); setForm({ title: t.title, description: t.description || '', deadline: t.deadline || '', priority: t.priority }); setModal(true); };

  const handleSave = () => {
    if (!form.title.trim()) {
      Platform.OS === 'web' ? window.alert('Title is required') : Alert.alert('Error', 'Title is required');
      return;
    }
    if (editTarget) dispatch(updateTask({ id: editTarget.id, data: { ...form, deadline: form.deadline || null } }));
    else dispatch(addTask({ uid: user!.uid, ...form, deadline: form.deadline || null }));
    setModal(false);
  };

  const handleDelete = async (t: Task) => {
    const confirmed = Platform.OS === 'web'
      ? window.confirm(`Delete "${t.title}"?`)
      : await new Promise<boolean>((resolve) =>
          Alert.alert('Delete', `Delete "${t.title}"?`, [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
            { text: 'Delete', style: 'destructive', onPress: () => resolve(true) },
          ])
        );
    if (confirmed) dispatch(deleteTask(t.id));
  };

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.title}>Tasks</Text>
          <Text style={s.subtitle}>{open.length} open · {closed.length} closed</Text>
        </View>
        <TouchableOpacity style={s.newBtn} onPress={openAdd}>
          <Ionicons name="add" size={16} color="#fff" />
          <Text style={s.newBtnText}>New task</Text>
        </TouchableOpacity>
      </View>

      {/* Tab bar — GitHub issues style */}
      <View style={s.tabBar}>
        <TouchableOpacity style={[s.tabItem, tab === 'open' && s.tabItemActive]} onPress={() => setTab('open')}>
          <Ionicons name="ellipse-outline" size={14} color={tab === 'open' ? Colors.textPrimary : Colors.textMuted} />
          <Text style={[s.tabText, tab === 'open' && s.tabTextActive]}>Open</Text>
          <View style={s.tabCount}><Text style={s.tabCountText}>{open.length}</Text></View>
        </TouchableOpacity>
        <TouchableOpacity style={[s.tabItem, tab === 'closed' && s.tabItemActive]} onPress={() => setTab('closed')}>
          <Ionicons name="checkmark-circle-outline" size={14} color={tab === 'closed' ? Colors.textPrimary : Colors.textMuted} />
          <Text style={[s.tabText, tab === 'closed' && s.tabTextActive]}>Closed</Text>
          <View style={s.tabCount}><Text style={s.tabCountText}>{closed.length}</Text></View>
        </TouchableOpacity>
      </View>

      {isLoading
        ? <ActivityIndicator color={Colors.success} style={{ marginTop: 40 }} />
        : list.length === 0
          ? (
            <View style={s.empty}>
              <View style={s.emptyIcon}>
                <Ionicons name={tab === 'open' ? 'ellipse-outline' : 'checkmark-circle-outline'} size={32} color={Colors.textMuted} />
              </View>
              <Text style={s.emptyTitle}>{tab === 'open' ? 'No open tasks' : 'No closed tasks'}</Text>
              <Text style={s.emptySub}>{tab === 'open' ? 'Create a new task to get started.' : 'Complete some tasks to see them here.'}</Text>
              {tab === 'open' && (
                <TouchableOpacity style={s.emptyBtn} onPress={openAdd}>
                  <Text style={s.emptyBtnText}>New task</Text>
                </TouchableOpacity>
              )}
            </View>
          )
          : (
            <FlatList
              data={list} keyExtractor={(i) => i.id}
              contentContainerStyle={s.list}
              ItemSeparatorComponent={() => <View style={s.separator} />}
              renderItem={({ item }) => (
                <IssueRow
                  task={item}
                  onToggle={() => dispatch(toggleTaskComplete({ id: item.id, completed: item.completed }))}
                  onEdit={() => openEdit(item)}
                  onDelete={() => handleDelete(item)}
                />
              )}
            />
          )
      }

      {/* New/Edit Modal */}
      <Modal visible={modal} animationType="slide" transparent>
        <KeyboardAvoidingView style={s.overlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={s.sheet}>
            <View style={s.sheetTop}>
              <Text style={s.sheetTitle}>{editTarget ? 'Edit task' : 'New task'}</Text>
              <TouchableOpacity onPress={() => setModal(false)} style={s.closeBtn}>
                <Ionicons name="close" size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {[
                { label: 'Title', key: 'title', placeholder: 'Task title', multi: false },
                { label: 'Description', key: 'description', placeholder: 'Add a description...', multi: true },
                { label: 'Deadline', key: 'deadline', placeholder: 'e.g. Dec 25, 2025', multi: false },
              ].map((f) => (
                <View key={f.key} style={s.formField}>
                  <Text style={s.formLabel}>{f.label}</Text>
                  <TextInput
                    style={[s.formInput, f.multi && { height: 80, textAlignVertical: 'top' }]}
                    value={(form as any)[f.key]}
                    onChangeText={(v) => setForm({ ...form, [f.key]: v })}
                    placeholder={f.placeholder}
                    placeholderTextColor={Colors.textMuted}
                    multiline={f.multi}
                  />
                </View>
              ))}

              <View style={s.formField}>
                <Text style={s.formLabel}>Priority</Text>
                <View style={s.priorityRow}>
                  {PRIORITIES.map((p) => (
                    <TouchableOpacity key={p}
                      style={[s.priorityChip, form.priority === p && { backgroundColor: PC[p] + '25', borderColor: PC[p] }]}
                      onPress={() => setForm({ ...form, priority: p })}
                    >
                      <View style={[s.priorityDot, { backgroundColor: PC[p] }]} />
                      <Text style={[s.priorityText, form.priority === p && { color: PC[p] }]}>
                        {p.charAt(0).toUpperCase() + p.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity style={s.submitBtn} onPress={handleSave}>
                <Text style={s.submitText}>{editTarget ? 'Save changes' : 'Submit new task'}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function IssueRow({ task, onToggle, onEdit, onDelete }: { task: Task; onToggle: () => void; onEdit: () => void; onDelete: () => void }) {
  const pc = PC[task.priority];
  return (
    <View style={ir.row}>
      <TouchableOpacity onPress={onToggle} style={ir.check}>
        <Ionicons
          name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
          size={20}
          color={task.completed ? Colors.accent : Colors.success}
        />
      </TouchableOpacity>
      <View style={ir.body}>
        <Text style={[ir.title, task.completed && ir.titleClosed]} numberOfLines={1}>{task.title}</Text>
        <View style={ir.meta}>
          <View style={[ir.label, { backgroundColor: pc + '25', borderColor: pc + '55' }]}>
            <View style={[ir.dot, { backgroundColor: pc }]} />
            <Text style={[ir.labelText, { color: pc }]}>{task.priority}</Text>
          </View>
          {task.deadline && (
            <View style={ir.metaChip}>
              <Ionicons name="calendar-outline" size={11} color={Colors.textMuted} />
              <Text style={ir.metaText}>{task.deadline}</Text>
            </View>
          )}
          {task.description ? (
            <Text style={ir.desc} numberOfLines={1}>{task.description}</Text>
          ) : null}
        </View>
      </View>
      <View style={ir.actions}>
        <TouchableOpacity onPress={onEdit} style={ir.actionBtn}>
          <Ionicons name="pencil-outline" size={15} color={Colors.textMuted} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onDelete} style={ir.actionBtn}>
          <Ionicons name="trash-outline" size={15} color={Colors.error} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title: { fontSize: 20, fontWeight: '600', color: Colors.textPrimary },
  subtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 2, fontFamily: 'monospace' },
  newBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.primaryLight + '55' },
  newBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  tabBar: { flexDirection: 'row', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: Colors.bgSecondary },
  tabItem: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 2, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabItemActive: { borderBottomColor: Colors.accent },
  tabText: { fontSize: 14, color: Colors.textMuted, fontWeight: '500' },
  tabTextActive: { color: Colors.textPrimary, fontWeight: '600' },
  tabCount: { backgroundColor: Colors.bgOverlay, paddingHorizontal: 7, paddingVertical: 1, borderRadius: Radius.full },
  tabCountText: { fontSize: 11, color: Colors.textMuted, fontFamily: 'monospace' },
  list: { paddingBottom: 80 },
  separator: { height: 1, backgroundColor: Colors.border },
  empty: { flex: 1, alignItems: 'center', paddingTop: 60, paddingHorizontal: Spacing.xl, gap: Spacing.md },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgSecondary, justifyContent: 'center', alignItems: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: Colors.textPrimary },
  emptySub: { fontSize: 14, color: Colors.textMuted, textAlign: 'center', lineHeight: 20 },
  emptyBtn: { backgroundColor: Colors.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: Radius.md, marginTop: 4 },
  emptyBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Colors.bgSecondary, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: Spacing.lg, paddingBottom: 40, maxHeight: '85%', borderTopWidth: 1, borderColor: Colors.border },
  sheetTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  sheetTitle: { fontSize: 18, fontWeight: '600', color: Colors.textPrimary },
  closeBtn: { padding: 4 },
  formField: { marginBottom: Spacing.md },
  formLabel: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: 6 },
  formInput: { backgroundColor: Colors.bg, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: Spacing.sm, paddingVertical: 10, fontSize: 14, color: Colors.textPrimary },
  priorityRow: { flexDirection: 'row', gap: Spacing.sm },
  priorityChip: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bg },
  priorityDot: { width: 8, height: 8, borderRadius: 4 },
  priorityText: { fontSize: 13, fontWeight: '500', color: Colors.textMuted },
  submitBtn: { backgroundColor: Colors.primary, paddingVertical: 13, borderRadius: Radius.md, alignItems: 'center', marginTop: Spacing.sm, borderWidth: 1, borderColor: Colors.primaryLight + '55' },
  submitText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
const ir = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', padding: Spacing.md, backgroundColor: Colors.bgSecondary, gap: Spacing.sm },
  check: { marginTop: 1 },
  body: { flex: 1, gap: 6 },
  title: { fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  titleClosed: { color: Colors.textMuted, textDecorationLine: 'line-through' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' },
  label: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full, borderWidth: 1 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  labelText: { fontSize: 11, fontWeight: '500', textTransform: 'capitalize' },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: Colors.textMuted, fontFamily: 'monospace' },
  desc: { fontSize: 12, color: Colors.textMuted, flex: 1 },
  actions: { flexDirection: 'column', gap: 4 },
  actionBtn: { padding: 4 },
});
