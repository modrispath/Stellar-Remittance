import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { getAccountBalances } from '../services/stellar';

const router = Router();

// GET /api/wallet/balances
router.get('/balances', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { publicKey } = req.query;
    if (!publicKey || typeof publicKey !== 'string') {
      return res.status(400).json({ error: 'publicKey query param required' });
    }

    const balances = await getAccountBalances(publicKey);
    res.json({ balances });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
