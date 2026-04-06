import { useEffect, useState } from 'react';
import api from '../lib/api';

interface Balance {
  currency: string;
  amount: number;
}

export default function Dashboard() {
  const [balances, setBalances] = useState<Balance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const publicKey = localStorage.getItem('publicKey');
    if (!publicKey) return setLoading(false);

    api
      .get(`/wallet/balances?publicKey=${publicKey}`)
      .then((res) => setBalances(res.data.balances))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <h2>Wallet</h2>
      {loading ? (
        <p>Loading balances...</p>
      ) : balances.length === 0 ? (
        <p>No balances found. Make sure your wallet is funded.</p>
      ) : (
        <div className="balance-grid">
          {balances.map((b) => (
            <div key={b.currency} className="balance-card">
              <span className="currency">{b.currency}</span>
              <span className="amount">{b.amount.toFixed(4)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
