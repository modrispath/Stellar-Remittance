import { useState, useEffect } from 'react';
import api from '../lib/api';

export default function Send() {
  const [form, setForm] = useState({
    recipientAddress: '',
    amount: '',
    sourceCurrency: 'XLM',
    destinationCurrency: 'NGN',
    memo: '',
  });
  const [quote, setQuote] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!form.amount || parseFloat(form.amount) <= 0) return setQuote(null);
    const timeout = setTimeout(async () => {
      try {
        const res = await api.get(
          `/quotes?from=${form.sourceCurrency}&to=${form.destinationCurrency}&amount=${form.amount}`
        );
        setQuote(res.data);
      } catch {
        setQuote(null);
      }
    }, 500);
    return () => clearTimeout(timeout);
  }, [form.amount, form.sourceCurrency, form.destinationCurrency]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const senderSecret = localStorage.getItem('secretKey');
      if (!senderSecret) throw new Error('No wallet secret found');

      const res = await api.post('/transactions/send', { ...form, senderSecret });
      setSuccess(`Sent! Tx: ${res.data.transaction.stellarTxHash}`);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }

  const currencies = ['XLM', 'NGN', 'GHS', 'KES', 'ZAR', 'USDC'];

  return (
    <div className="page">
      <h2>Send Money</h2>
      <form onSubmit={handleSend} className="send-form">
        <label>Recipient Address</label>
        <input
          placeholder="G... Stellar address"
          value={form.recipientAddress}
          onChange={(e) => setForm({ ...form, recipientAddress: e.target.value })}
          required
        />

        <div className="row">
          <div>
            <label>Amount</label>
            <input
              type="number"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
          </div>
          <div>
            <label>From</label>
            <select
              value={form.sourceCurrency}
              onChange={(e) => setForm({ ...form, sourceCurrency: e.target.value })}
            >
              {currencies.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label>To</label>
            <select
              value={form.destinationCurrency}
              onChange={(e) => setForm({ ...form, destinationCurrency: e.target.value })}
            >
              {currencies.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <input
          placeholder="Memo (optional)"
          value={form.memo}
          onChange={(e) => setForm({ ...form, memo: e.target.value })}
        />

        {quote && (
          <div className="quote-box">
            <p>Recipient gets: <strong>{quote.destinationAmount} {quote.destinationCurrency}</strong></p>
            <p>Rate: 1 {quote.sourceCurrency} = {quote.exchangeRate} {quote.destinationCurrency}</p>
            <p>Fee: {quote.fee} {quote.sourceCurrency}</p>
            <p>Est. time: {quote.estimatedTime}</p>
          </div>
        )}

        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Sending...' : 'Send ⚡'}
        </button>
      </form>
    </div>
  );
}
