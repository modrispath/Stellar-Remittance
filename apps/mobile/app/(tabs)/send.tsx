import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

export default function SendScreen() {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('XLM');

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Send Money ⚡</Text>

      <Text style={styles.label}>Recipient (address or phone)</Text>
      <TextInput
        style={styles.input}
        placeholder="G... or +234..."
        placeholderTextColor="#4b5563"
        value={recipient}
        onChangeText={setRecipient}
      />

      <Text style={styles.label}>Amount</Text>
      <TextInput
        style={styles.input}
        placeholder="0.00"
        placeholderTextColor="#4b5563"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />

      <Text style={styles.label}>Currency</Text>
      <View style={styles.currencyRow}>
        {['XLM', 'NGN', 'GHS', 'KES'].map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.currencyBtn, currency === c && styles.currencyBtnActive]}
            onPress={() => setCurrency(c)}
          >
            <Text style={[styles.currencyText, currency === c && styles.currencyTextActive]}>
              {c}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.sendBtn}>
        <Text style={styles.sendBtnText}>Send ⚡</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0e1a', padding: 20 },
  title: { color: '#e2e8f0', fontSize: 22, fontWeight: '700', marginBottom: 24 },
  label: { color: '#9ca3af', fontSize: 13, marginBottom: 6 },
  input: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 10,
    color: '#e2e8f0',
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
  },
  currencyRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  currencyBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#374151',
  },
  currencyBtnActive: { backgroundColor: '#1d4ed8', borderColor: '#2563eb' },
  currencyText: { color: '#9ca3af' },
  currencyTextActive: { color: '#fff', fontWeight: '600' },
  sendBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  sendBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
