import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { sendPayment, pathPayment } from '../services/stellar';
import { FEE_RATE } from '../../../packages/shared/src/constants';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// POST /api/transactions/send
router.post('/send', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const {
      senderSecret,
      recipientAddress,
      amount,
      sourceCurrency,
      destinationCurrency,
      memo,
    } = req.body;

    if (!senderSecret || !recipientAddress || !amount || !sourceCurrency) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const fee = parseFloat(amount) * FEE_RATE;
    const netAmount = (parseFloat(amount) - fee).toFixed(7);

    let txHash: string;

    if (sourceCurrency === destinationCurrency || destinationCurrency === 'XLM') {
      txHash = await sendPayment({
        senderSecret,
        recipientPublicKey: recipientAddress,
        amount: netAmount,
        assetCode: sourceCurrency,
        memo,
      });
    } else {
      txHash = await pathPayment({
        senderSecret,
        recipientPublicKey: recipientAddress,
        sendAssetCode: sourceCurrency,
        sendMax: amount,
        destAssetCode: destinationCurrency,
        destAmount: netAmount,
      });
    }

    const transaction = {
      id: uuidv4(),
      senderId: req.userId,
      recipientAddress,
      amount: parseFloat(amount),
      sourceCurrency,
      destinationCurrency,
      fee,
      status: 'completed',
      stellarTxHash: txHash,
      createdAt: new Date().toISOString(),
    };

    // TODO: persist to Firebase/DB

    res.status(201).json({ transaction });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/transactions
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    // TODO: fetch from DB filtered by req.userId
    res.json({ transactions: [] });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
