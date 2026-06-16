// types/index.ts

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL: string | null;
  createdAt: string;
}

export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  uid: string;
  title: string;
  description: string;
  deadline: string | null;
  priority: Priority;
  completed: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Note {
  id: string;
  uid: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

export interface TasksState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
}

export interface NotesState {
  notes: Note[];
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
}
