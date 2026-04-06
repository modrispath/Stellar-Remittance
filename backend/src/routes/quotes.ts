import { Router, Request, Response } from 'express';
import { FEE_RATE } from '../../../packages/shared/src/constants';

const router = Router();

// GET /api/quotes?from=XLM&to=NGN&amount=100
router.get('/', async (req: Request, res: Response) => {
  try {
    const { from, to, amount } = req.query;
    if (!from || !to || !amount) {
      return res.status(400).json({ error: 'from, to, and amount are required' });
    }

    const sourceAmount = parseFloat(amount as string);

    // TODO: fetch live rates from Stellar DEX / oracle
    const mockRates: Record<string, number> = {
      'XLM_NGN': 1800,
      'XLM_GHS': 15,
      'XLM_KES': 170,
      'XLM_ZAR': 22,
      'XLM_USD': 0.11,
      'NGN_XLM': 1 / 1800,
    };

    const rateKey = `${from}_${to}`;
    const rate = mockRates[rateKey] || 1;
    const fee = sourceAmount * FEE_RATE;
    const destinationAmount = (sourceAmount - fee) * rate;

    const expiresAt = new Date(Date.now() + 30_000).toISOString(); // 30s quote validity

    res.json({
      sourceCurrency: from,
      destinationCurrency: to,
      sourceAmount,
      destinationAmount: parseFloat(destinationAmount.toFixed(2)),
      exchangeRate: rate,
      fee: parseFloat(fee.toFixed(6)),
      estimatedTime: '~5 seconds',
      expiresAt,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
