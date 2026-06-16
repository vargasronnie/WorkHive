// store/tasksSlice.ts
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
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Task, TasksState, Priority } from '../types';

const initialState: TasksState = {
  tasks: [],
  isLoading: false,
  error: null,
};

export const fetchTasks = createAsyncThunk(
  'tasks/fetchAll',
  async (uid: string, { rejectWithValue }) => {
    try {
      const q = query(
        collection(db, 'tasks'),
        where('uid', '==', uid),
        orderBy('createdAt', 'desc')
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Task[];
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const addTask = createAsyncThunk(
  'tasks/add',
  async (
    data: { uid: string; title: string; description: string; deadline: string | null; priority: Priority },
    { rejectWithValue }
  ) => {
    try {
      const docRef = await addDoc(collection(db, 'tasks'), {
        ...data,
        completed: false,
        createdAt: new Date().toISOString(),
      });
      return { id: docRef.id, ...data, completed: false, createdAt: new Date().toISOString() } as Task;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateTask = createAsyncThunk(
  'tasks/update',
  async ({ id, data }: { id: string; data: Partial<Task> }, { rejectWithValue }) => {
    try {
      await updateDoc(doc(db, 'tasks', id), { ...data, updatedAt: new Date().toISOString() });
      return { id, data };
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteTask = createAsyncThunk(
  'tasks/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await deleteDoc(doc(db, 'tasks', id));
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const toggleTaskComplete = createAsyncThunk(
  'tasks/toggle',
  async ({ id, completed }: { id: string; completed: boolean }, { rejectWithValue }) => {
    try {
      await updateDoc(doc(db, 'tasks', id), {
        completed: !completed,
        updatedAt: new Date().toISOString(),
      });
      return { id, completed: !completed };
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    clearTasks: (state) => { state.tasks = []; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tasks = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(addTask.fulfilled, (state, action) => {
        state.tasks.unshift(action.payload);
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const { id, data } = action.payload;
        const idx = state.tasks.findIndex((t) => t.id === id);
        if (idx !== -1) state.tasks[idx] = { ...state.tasks[idx], ...data };
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter((t) => t.id !== action.payload);
      })
      .addCase(toggleTaskComplete.fulfilled, (state, action) => {
        const { id, completed } = action.payload;
        const idx = state.tasks.findIndex((t) => t.id === id);
        if (idx !== -1) state.tasks[idx].completed = completed;
      });
  },
});

export const { clearTasks } = tasksSlice.actions;
export default tasksSlice.reducer;
