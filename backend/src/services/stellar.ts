import * as StellarSdk from '@stellar/stellar-sdk';
import dotenv from 'dotenv';

dotenv.config();

const isTestnet = process.env.STELLAR_NETWORK !== 'mainnet';
const horizonUrl = process.env.STELLAR_HORIZON_URL || 'https://horizon-testnet.stellar.org';

export const server = new StellarSdk.Horizon.Server(horizonUrl);
export const networkPassphrase = isTestnet
  ? StellarSdk.Networks.TESTNET
  : StellarSdk.Networks.PUBLIC;

/**
 * Create a new Stellar keypair (wallet)
 */
export function createWallet() {
  const keypair = StellarSdk.Keypair.random();
  return {
    publicKey: keypair.publicKey(),
    secretKey: keypair.secret(),
  };
}

/**
 * Fund a testnet account via Friendbot
 */
export async function fundTestnetAccount(publicKey: string): Promise<void> {
  const response = await fetch(
    `https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`
  );
  if (!response.ok) throw new Error('Failed to fund testnet account');
}

/**
 * Get account balances
 */
export async function getAccountBalances(publicKey: string) {
  const account = await server.loadAccount(publicKey);
  return account.balances.map((b: any) => ({
    currency: b.asset_type === 'native' ? 'XLM' : b.asset_code,
    amount: parseFloat(b.balance),
  }));
}

/**
 * Send a payment on Stellar
 */
export async function sendPayment({
  senderSecret,
  recipientPublicKey,
  amount,
  assetCode = 'XLM',
  assetIssuer,
  memo,
}: {
  senderSecret: string;
  recipientPublicKey: string;
  amount: string;
  assetCode?: string;
  assetIssuer?: string;
  memo?: string;
}) {
  const senderKeypair = StellarSdk.Keypair.fromSecret(senderSecret);
  const senderAccount = await server.loadAccount(senderKeypair.publicKey());

  const asset =
    assetCode === 'XLM'
      ? StellarSdk.Asset.native()
      : new StellarSdk.Asset(assetCode, assetIssuer!);

  const txBuilder = new StellarSdk.TransactionBuilder(senderAccount, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase,
  })
    .addOperation(
      StellarSdk.Operation.payment({
        destination: recipientPublicKey,
        asset,
        amount,
      })
    )
    .setTimeout(30);

  if (memo) txBuilder.addMemo(StellarSdk.Memo.text(memo));

  const tx = txBuilder.build();
  tx.sign(senderKeypair);

  const result = await server.submitTransaction(tx);
  return result.hash;
}

/**
 * Perform a path payment (currency swap)
 */
export async function pathPayment({
  senderSecret,
  recipientPublicKey,
  sendAssetCode,
  sendMax,
  destAssetCode,
  destAmount,
  destAssetIssuer,
  sendAssetIssuer,
}: {
  senderSecret: string;
  recipientPublicKey: string;
  sendAssetCode: string;
  sendMax: string;
  destAssetCode: string;
  destAmount: string;
  destAssetIssuer?: string;
  sendAssetIssuer?: string;
}) {
  const senderKeypair = StellarSdk.Keypair.fromSecret(senderSecret);
  const senderAccount = await server.loadAccount(senderKeypair.publicKey());

  const sendAsset =
    sendAssetCode === 'XLM'
      ? StellarSdk.Asset.native()
      : new StellarSdk.Asset(sendAssetCode, sendAssetIssuer!);

  const destAsset =
    destAssetCode === 'XLM'
      ? StellarSdk.Asset.native()
      : new StellarSdk.Asset(destAssetCode, destAssetIssuer!);

  const tx = new StellarSdk.TransactionBuilder(senderAccount, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase,
  })
    .addOperation(
      StellarSdk.Operation.pathPaymentStrictReceive({
        sendAsset,
        sendMax,
        destination: recipientPublicKey,
        destAsset,
        destAmount,
        path: [],
      })
    )
    .setTimeout(30)
    .build();

  tx.sign(senderKeypair);
  const result = await server.submitTransaction(tx);
  return result.hash;
}
