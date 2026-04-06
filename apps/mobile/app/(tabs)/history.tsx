import { View, Text, StyleSheet, FlatList } from 'react-native';

const mockTx = [
  { id: '1', type: 'sent', amount: '50 XLM', to: 'Nigeria', date: 'Today', status: 'completed' },
  { id: '2', type: 'received', amount: '25 XLM', from: 'Ghana', date: 'Yesterday', status: 'completed' },
];

export default function HistoryScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Transaction History</Text>
      <FlatList
        data={mockTx}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.txItem}>
            <Text style={styles.txIcon}>{item.type === 'sent' ? '⬆️' : '⬇️'}</Text>
            <View style={styles.txInfo}>
              <Text style={styles.txAmount}>{item.amount}</Text>
              <Text style={styles.txMeta}>
                {item.type === 'sent' ? `To ${item.to}` : `From ${item.from}`} · {item.date}
              </Text>
            </View>
            <Text style={[styles.txStatus, item.status === 'completed' && styles.completed]}>
              {item.status}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0e1a', padding: 20 },
  title: { color: '#e2e8f0', fontSize: 22, fontWeight: '700', marginBottom: 20 },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    gap: 12,
  },
  txIcon: { fontSize: 24 },
  txInfo: { flex: 1 },
  txAmount: { color: '#e2e8f0', fontWeight: '600', fontSize: 15 },
  txMeta: { color: '#6b7280', fontSize: 13, marginTop: 2 },
  txStatus: { color: '#6b7280', fontSize: 12 },
  completed: { color: '#34d399' },
});
