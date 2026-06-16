// hooks/useAuthListener.ts
import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { setUser } from '../store/authSlice';
import { useAppDispatch } from './hooks';

export function useAuthListener() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (snap.exists()) {
            dispatch(setUser(snap.data() as any));
          } else {
            dispatch(setUser({
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || 'User',
              email: firebaseUser.email || '',
              photoURL: firebaseUser.photoURL,
              createdAt: new Date().toISOString(),
            }));
          }
        } catch {
          dispatch(setUser(null));
        }
      } else {
        dispatch(setUser(null));
      }
    });
    return unsub;
  }, [dispatch]);
}
