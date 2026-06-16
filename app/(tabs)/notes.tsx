// app/(tabs)/notes.tsx
import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../hooks/hooks';
import { addNote, updateNote, deleteNote, setSearchQuery } from '../../store/notesSlice';
import { Colors, Spacing, Radius } from '../../constants/theme';
import { Note } from '../../types';

export default function NotesScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { notes, searchQuery, isLoading } = useAppSelector((s) => s.notes);
  const [modal, setModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Note | null>(null);
  const [form, setForm] = useState({ title: '', content: '' });

  const filtered = searchQuery.trim()
    ? notes.filter((n) => n.title?.toLowerCase().includes(searchQuery.toLowerCase()) || n.content?.toLowerCase().includes(searchQuery.toLowerCase()))
    : notes;

  const openAdd = () => { setEditTarget(null); setForm({ title: '', content: '' }); setModal(true); };
  const openEdit = (n: Note) => { setEditTarget(n); setForm({ title: n.title || '', content: n.content || '' }); setModal(true); };

  const handleSave = () => {
    if (!form.title.trim() && !form.content.trim()) { Alert.alert('Error', 'Note cannot be empty.'); return; }
    if (editTarget) dispatch(updateNote({ id: editTarget.id, data: form }));
    else dispatch(addNote({ uid: user!.uid, ...form }));
    setModal(false);
  };

  const handleDelete = async (n: Note) => {
    const confirmed = Platform.OS === 'web'
      ? window.confirm(`Delete "${n.title || 'this note'}"?`)
      : await new Promise<boolean>((resolve) =>
          Alert.alert('Delete', `Delete "${n.title || 'this note'}"?`, [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
            { text: 'Delete', style: 'destructive', onPress: () => resolve(true) },
          ])
        );
    if (confirmed) dispatch(deleteNote(n.id));
  };

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.title}>Notes</Text>
          <Text style={s.subtitle}>{notes.length} note{notes.length !== 1 ? 's' : ''} total</Text>
        </View>
        <TouchableOpacity style={s.newBtn} onPress={openAdd}>
          <Ionicons name="add" size={16} color="#fff" />
          <Text style={s.newBtnText}>New note</Text>
        </TouchableOpacity>
      </View>

      {/* Search — like GitHub's filter */}
      <View style={s.searchBar}>
        <Ionicons name="search-outline" size={15} color={Colors.textMuted} />
        <TextInput
          style={s.searchInput}
          value={searchQuery}
          onChangeText={(v) => dispatch(setSearchQuery(v))}
          placeholder="Filter notes..."
          placeholderTextColor={Colors.textMuted}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => dispatch(setSearchQuery(''))}>
            <Ionicons name="close-circle" size={15} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {isLoading
        ? <ActivityIndicator color={Colors.success} style={{ marginTop: 40 }} />
        : filtered.length === 0
          ? (
            <View style={s.empty}>
              <View style={s.emptyIcon}>
                <Ionicons name="document-text-outline" size={32} color={Colors.textMuted} />
              </View>
              <Text style={s.emptyTitle}>{searchQuery ? 'No results found' : 'No notes yet'}</Text>
              <Text style={s.emptySub}>{searchQuery ? `Nothing matched "${searchQuery}"` : 'Create your first note.'}</Text>
              {!searchQuery && (
                <TouchableOpacity style={s.emptyBtn} onPress={openAdd}>
                  <Text style={s.emptyBtnText}>New note</Text>
                </TouchableOpacity>
              )}
            </View>
          )
          : (
            <FlatList
              data={filtered}
              keyExtractor={(i) => i.id}
              contentContainerStyle={s.list}
              ItemSeparatorComponent={() => <View style={s.separator} />}
              renderItem={({ item }) => (
                <NoteRow note={item} onEdit={() => openEdit(item)} onDelete={() => handleDelete(item)} />
              )}
            />
          )
      }

      {/* Modal */}
      <Modal visible={modal} animationType="slide" transparent>
        <KeyboardAvoidingView style={s.overlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={s.sheet}>
            <View style={s.sheetTop}>
              <View>
                <Text style={s.sheetTitle}>{editTarget ? 'Edit note' : 'New note'}</Text>
                {editTarget && <Text style={s.sheetSub}>Editing · {editTarget.title || 'Untitled'}</Text>}
              </View>
              <TouchableOpacity onPress={() => setModal(false)} style={s.closeBtn}>
                <Ionicons name="close" size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={s.noteTitleInput}
              value={form.title}
              onChangeText={(v) => setForm({ ...form, title: v })}
              placeholder="Note title"
              placeholderTextColor={Colors.textMuted}
            />

            <View style={s.editorWrap}>
              <TextInput
                style={s.noteContentInput}
                value={form.content}
                onChangeText={(v) => setForm({ ...form, content: v })}
                placeholder="Write your note here..."
                placeholderTextColor={Colors.textMuted}
                multiline
                textAlignVertical="top"
              />
            </View>

            <TouchableOpacity style={s.submitBtn} onPress={handleSave}>
              <Text style={s.submitText}>{editTarget ? 'Save changes' : 'Create note'}</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function NoteRow({ note, onEdit, onDelete }: { note: Note; onEdit: () => void; onDelete: () => void }) {
  const words = note.content?.trim().split(/\s+/).length || 0;
  return (
    <TouchableOpacity style={nr.row} onPress={onEdit} activeOpacity={0.7}>
      <View style={nr.iconWrap}>
        <Ionicons name="document-text-outline" size={16} color={Colors.textMuted} />
      </View>
      <View style={nr.body}>
        <Text style={nr.title} numberOfLines={1}>{note.title || 'Untitled'}</Text>
        <Text style={nr.preview} numberOfLines={2}>{note.content || 'No content'}</Text>
        <Text style={nr.meta}>{words} words</Text>
      </View>
      <TouchableOpacity onPress={onDelete} style={nr.deleteBtn}>
        <Ionicons name="trash-outline" size={15} color={Colors.error} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title: { fontSize: 20, fontWeight: '600', color: Colors.textPrimary },
  subtitle: { fontSize: 12, color: Colors.textMuted, marginTop: 2, fontFamily: 'monospace' },
  newBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.primaryLight + '55' },
  newBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.bgSecondary, borderBottomWidth: 1, borderBottomColor: Colors.border, paddingHorizontal: Spacing.md, paddingVertical: 10 },
  searchInput: { flex: 1, fontSize: 14, color: Colors.textPrimary, paddingVertical: 4, backgroundColor: Colors.bg, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: Spacing.sm },
  list: { paddingBottom: 80 },
  separator: { height: 1, backgroundColor: Colors.border },
  empty: { flex: 1, alignItems: 'center', paddingTop: 60, paddingHorizontal: Spacing.xl, gap: Spacing.md },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgSecondary, justifyContent: 'center', alignItems: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: Colors.textPrimary },
  emptySub: { fontSize: 14, color: Colors.textMuted, textAlign: 'center' },
  emptyBtn: { backgroundColor: Colors.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: Radius.md },
  emptyBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Colors.bgSecondary, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: Spacing.lg, paddingBottom: 40, maxHeight: '85%', borderTopWidth: 1, borderColor: Colors.border },
  sheetTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.md },
  sheetTitle: { fontSize: 18, fontWeight: '600', color: Colors.textPrimary },
  sheetSub: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  closeBtn: { padding: 4 },
  noteTitleInput: { fontSize: 18, fontWeight: '600', color: Colors.textPrimary, borderBottomWidth: 1, borderBottomColor: Colors.border, paddingBottom: Spacing.sm, marginBottom: Spacing.sm },
  editorWrap: { backgroundColor: Colors.bg, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, marginBottom: Spacing.md },
  noteContentInput: { fontSize: 14, color: Colors.textPrimary, minHeight: 160, padding: Spacing.sm, lineHeight: 22 },
  submitBtn: { backgroundColor: Colors.primary, paddingVertical: 13, borderRadius: Radius.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.primaryLight + '55' },
  submitText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
const nr = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', padding: Spacing.md, backgroundColor: Colors.bgSecondary, gap: Spacing.sm },
  iconWrap: { width: 32, height: 32, borderRadius: Radius.md, backgroundColor: Colors.bgTertiary, justifyContent: 'center', alignItems: 'center', marginTop: 2 },
  body: { flex: 1, gap: 3 },
  title: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  preview: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  meta: { fontSize: 11, color: Colors.textMuted, fontFamily: 'monospace' },
  deleteBtn: { padding: 4, marginTop: 2 },
});
