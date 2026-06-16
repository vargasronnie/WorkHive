// store/notesSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  getDocs,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Note, NotesState } from '../types';

const initialState: NotesState = {
  notes: [],
  searchQuery: '',
  isLoading: false,
  error: null,
};

export const fetchNotes = createAsyncThunk(
  'notes/fetchAll',
  async (uid: string, { rejectWithValue }) => {
    try {
      const q = query(
        collection(db, 'notes'),
        where('uid', '==', uid),
        orderBy('updatedAt', 'desc')
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Note[];
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const addNote = createAsyncThunk(
  'notes/add',
  async (
    data: { uid: string; title: string; content: string },
    { rejectWithValue }
  ) => {
    try {
      const now = new Date().toISOString();
      const docRef = await addDoc(collection(db, 'notes'), {
        ...data,
        createdAt: now,
        updatedAt: now,
      });
      return { id: docRef.id, ...data, createdAt: now, updatedAt: now } as Note;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateNote = createAsyncThunk(
  'notes/update',
  async ({ id, data }: { id: string; data: Partial<Note> }, { rejectWithValue }) => {
    try {
      const updatedAt = new Date().toISOString();
      await updateDoc(doc(db, 'notes', id), { ...data, updatedAt });
      return { id, data: { ...data, updatedAt } };
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteNote = createAsyncThunk(
  'notes/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await deleteDoc(doc(db, 'notes', id));
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    clearNotes: (state) => { state.notes = []; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotes.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchNotes.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notes = action.payload;
      })
      .addCase(fetchNotes.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(addNote.fulfilled, (state, action) => {
        state.notes.unshift(action.payload);
      })
      .addCase(updateNote.fulfilled, (state, action) => {
        const { id, data } = action.payload;
        const idx = state.notes.findIndex((n) => n.id === id);
        if (idx !== -1) state.notes[idx] = { ...state.notes[idx], ...data };
      })
      .addCase(deleteNote.fulfilled, (state, action) => {
        state.notes = state.notes.filter((n) => n.id !== action.payload);
      });
  },
});

export const { setSearchQuery, clearNotes } = notesSlice.actions;
export default notesSlice.reducer;
