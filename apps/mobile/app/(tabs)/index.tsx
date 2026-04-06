import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function WalletScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.greeting}>Good morning 👋</Text>
      <View style={styles.balanceCard}>
        <Text style={styles.label}>Total Balance</Text>
        <Text style={styles.balance}>0.0000 XLM</Text>
      </View>
      <View style={styles.actions}>
        <View style={styles.actionBtn}>
          <Text style={styles.actionIcon}>⬆️</Text>
          <Text style={styles.actionLabel}>Send</Text>
        </View>
        <View style={styles.actionBtn}>
          <Text style={styles.actionIcon}>⬇️</Text>
          <Text style={styles.actionLabel}>Receive</Text>
        </View>
        <View style={styles.actionBtn}>
          <Text style={styles.actionIcon}>🔄</Text>
          <Text style={styles.actionLabel}>Swap</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0e1a', padding: 20 },
  greeting: { color: '#9ca3af', fontSize: 16, marginBottom: 20 },
  balanceCard: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 28,
    marginBottom: 24,
    alignItems: 'center',
  },
  label: { color: '#6b7280', fontSize: 14, marginBottom: 8 },
  balance: { color: '#60a5fa', fontSize: 36, fontWeight: '700' },
  actions: { flexDirection: 'row', justifyContent: 'space-around' },
  actionBtn: { alignItems: 'center', gap: 8 },
  actionIcon: { fontSize: 28 },
  actionLabel: { color: '#9ca3af', fontSize: 13 },
});
