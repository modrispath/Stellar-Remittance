export type Currency = 'XLM' | 'NGN' | 'GHS' | 'KES' | 'ZAR' | 'USD' | 'USDC';

export type TransactionStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'escrowed';

export interface User {
  id: string;
  phone: string;
  email?: string;
  walletAddress: string;
  kycStatus: 'unverified' | 'pending' | 'verified';
  createdAt: string;
}

export interface Transaction {
  id: string;
  senderId: string;
  recipientId: string;
  amount: number;
  sourceCurrency: Currency;
  destinationCurrency: Currency;
  fee: number;
  exchangeRate: number;
  status: TransactionStatus;
  stellarTxHash?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Wallet {
  address: string;
  publicKey: string;
  balances: WalletBalance[];
}

export interface WalletBalance {
  currency: Currency;
  amount: number;
}

export interface SendPaymentRequest {
  recipientPhone?: string;
  recipientAddress?: string;
  amount: number;
  sourceCurrency: Currency;
  destinationCurrency: Currency;
  memo?: string;
}

export interface QuoteResponse {
  sourceCurrency: Currency;
  destinationCurrency: Currency;
  sourceAmount: number;
  destinationAmount: number;
  exchangeRate: number;
  fee: number;
  estimatedTime: string;
  expiresAt: string;
}
