import { useEffect, useState } from 'react';
import api from '../lib/api';

interface Transaction {
  id: string;
  amount: number;
  sourceCurrency: string;
  destinationCurrency: string;
  status: string;
  stellarTxHash?: string;
  createdAt: string;
}

export default function History() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/transactions')
      .then((res) => setTransactions(res.data.transactions))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <h2>Transaction History</h2>
      {loading ? (
        <p>Loading...</p>
      ) : transactions.length === 0 ? (
        <p>No transactions yet. Send your first payment!</p>
      ) : (
        <table className="tx-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Amount</th>
              <th>From → To</th>
              <th>Status</th>
              <th>Tx Hash</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id}>
                <td>{new Date(tx.createdAt).toLocaleDateString()}</td>
                <td>{tx.amount}</td>
                <td>{tx.sourceCurrency} → {tx.destinationCurrency}</td>
                <td><span className={`status ${tx.status}`}>{tx.status}</span></td>
                <td>
                  {tx.stellarTxHash ? (
                    <a
                      href={`https://stellar.expert/explorer/testnet/tx/${tx.stellarTxHash}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {tx.stellarTxHash.slice(0, 8)}...
                    </a>
                  ) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
