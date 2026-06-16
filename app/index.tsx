// app/index.tsx
import { Redirect } from 'expo-router';
import { useAppSelector } from '../hooks/hooks';
import { useAuthListener } from '../hooks/useAuthListener';
import { View, ActivityIndicator } from 'react-native';
import { Colors } from '../constants/theme';

export default function Index() {
  useAuthListener();
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg }}>
        <ActivityIndicator color={Colors.success} size="large" />
      </View>
    );
  }

  return isAuthenticated
    ? <Redirect href="/(tabs)" />
    : <Redirect href="/auth/landing" />;
}
