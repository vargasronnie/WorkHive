// store/authSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { AuthState, UserProfile } from '../types';

const initialState: AuthState = {
  user: null,
  isLoading: false,
  isAuthenticated: false,
  error: null,
};

export const registerUser = createAsyncThunk(
  'auth/register',
  async (
    { name, email, password }: { name: string; email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      const profile: UserProfile = {
        uid: cred.user.uid,
        name,
        email,
        photoURL: null,
        createdAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'users', cred.user.uid), profile);
      return profile;
    } catch (err: any) {
      return rejectWithValue(
        err.code === 'auth/email-already-in-use' ? 'Email already in use' : err.message
      );
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      if (snap.exists()) return snap.data() as UserProfile;
      const fallback: UserProfile = {
        uid: cred.user.uid,
        name: cred.user.displayName || 'User',
        email: cred.user.email || email,
        photoURL: cred.user.photoURL,
        createdAt: new Date().toISOString(),
      };
      return fallback;
    } catch (err: any) {
      return rejectWithValue(
        err.code === 'auth/invalid-credential' ? 'Invalid email or password' : err.message
      );
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await signOut(auth);
  } catch (err: any) {
    return rejectWithValue(err.message);
  }
});

export const updateUserName = createAsyncThunk(
  'auth/updateName',
  async ({ uid, name }: { uid: string; name: string }, { rejectWithValue }) => {
    try {
      await updateProfile(auth.currentUser!, { displayName: name });
      await updateDoc(doc(db, 'users', uid), { name });
      return name;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateUserPhoto = createAsyncThunk(
  'auth/updatePhoto',
  async ({ uid, photoURL }: { uid: string; photoURL: string }, { rejectWithValue }) => {
    try {
      await updateProfile(auth.currentUser!, { photoURL });
      await updateDoc(doc(db, 'users', uid), { photoURL });
      return photoURL;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const changeUserPassword = createAsyncThunk(
  'auth/changePassword',
  async (
    { currentPassword, newPassword }: { currentPassword: string; newPassword: string },
    { rejectWithValue }
  ) => {
    try {
      const user = auth.currentUser!;
      const credential = EmailAuthProvider.credential(user.email!, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
    } catch (err: any) {
      return rejectWithValue(
        err.code === 'auth/wrong-password' ? 'Current password is incorrect' : err.message
      );
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<UserProfile | null>) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
      state.isLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(loginUser.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(updateUserName.fulfilled, (state, action) => {
        if (state.user) state.user.name = action.payload;
      })
      .addCase(updateUserPhoto.fulfilled, (state, action) => {
        if (state.user) state.user.photoURL = action.payload;
      });
  },
});

export const { setUser, clearError } = authSlice.actions;
export default authSlice.reducer;
