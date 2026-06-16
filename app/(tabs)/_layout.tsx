// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: Colors.bgSecondary, borderBottomWidth: 1, borderBottomColor: Colors.border } as any,
        headerTitleStyle: { fontWeight: '600', color: Colors.textPrimary, fontSize: 16 },
        headerShadowVisible: false,
        tabBarStyle: { backgroundColor: Colors.bgSecondary, borderTopWidth: 1, borderTopColor: Colors.border, height: 60, paddingBottom: 6 },
        tabBarActiveTintColor: Colors.textPrimary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500', marginBottom: 2 },
        tabBarIcon: ({ focused, color }) => {
          const icons: Record<string, [string, string]> = {
            index:   ['grid',          'grid-outline'],
            tasks:   ['checkbox',      'checkbox-outline'],
            notes:   ['document-text', 'document-text-outline'],
            profile: ['person-circle', 'person-circle-outline'],
          };
          const [active, inactive] = icons[route.name] ?? ['apps', 'apps-outline'];
          return <Ionicons name={(focused ? active : inactive) as any} size={20} color={focused ? Colors.primaryLight : color} />;
        },
        tabBarActiveBackgroundColor: 'transparent',
      })}
    >
      <Tabs.Screen name="index"   options={{ title: 'Dashboard' }} />
      <Tabs.Screen name="tasks"   options={{ title: 'Tasks' }} />
      <Tabs.Screen name="notes"   options={{ title: 'Notes' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
