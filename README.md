# 🐝 WorkHive

Personal productivity app — Expo Router + TypeScript + Redux Toolkit + Firebase

## Setup

1. `npm install`
2. Open `lib/firebase.ts` → paste your Firebase config
3. Enable **Auth (Email/Password)**, **Firestore**, **Storage** in Firebase Console
4. `npx expo start`

## Folder Structure
```
app/
  auth/         landing.tsx  login.tsx  register.tsx
  (tabs)/       _layout.tsx  index.tsx  tasks.tsx  notes.tsx  profile.tsx
  _layout.tsx   index.tsx
assets/images/
components/
constants/      theme.ts
hooks/          hooks.ts  useAuthListener.ts
lib/            firebase.ts
store/          index.ts  authSlice.ts  tasksSlice.ts  notesSlice.ts
types/          index.ts
```

## Firestore Indexes Needed
- `tasks`: uid (asc) + createdAt (desc)
- `notes`: uid (asc) + updatedAt (desc)

Click the auto-generated link in terminal when you first open Tasks/Notes.
