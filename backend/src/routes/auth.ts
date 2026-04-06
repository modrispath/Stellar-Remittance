import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { createWallet, fundTestnetAccount } from '../services/stellar';

const router = Router();

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { phone, email } = req.body;
    if (!phone) return res.status(400).json({ error: 'Phone number required' });

    const wallet = createWallet();

    // Fund on testnet automatically
    if (process.env.STELLAR_NETWORK === 'testnet') {
      await fundTestnetAccount(wallet.publicKey);
    }

    // TODO: persist user to Firebase/DB
    const userId = `user_${Date.now()}`;

    const token = jwt.sign({ userId }, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });

    res.status(201).json({
      token,
      user: { id: userId, phone, email, walletAddress: wallet.publicKey, kycStatus: 'unverified' },
      wallet: { publicKey: wallet.publicKey },
      // NOTE: In production, encrypt and store secretKey securely — never return it raw
      _devOnly_secretKey: process.env.NODE_ENV === 'development' ? wallet.secretKey : undefined,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ error: 'Phone number required' });

    // TODO: look up user from DB, verify OTP
    const userId = `user_placeholder`;
    const token = jwt.sign({ userId }, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });

    res.json({ token });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
