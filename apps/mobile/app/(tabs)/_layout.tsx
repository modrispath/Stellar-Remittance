import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: { backgroundColor: '#111827', borderTopColor: '#1f2937' },
        tabBarActiveTintColor: '#60a5fa',
        tabBarInactiveTintColor: '#6b7280',
        headerStyle: { backgroundColor: '#111827' },
        headerTintColor: '#e2e8f0',
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Wallet', tabBarLabel: 'Wallet' }} />
      <Tabs.Screen name="send" options={{ title: 'Send', tabBarLabel: 'Send' }} />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarLabel: 'History' }} />
    </Tabs>
  );
}
