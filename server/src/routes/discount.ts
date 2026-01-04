/**
 * Discount routes: validate discount codes.
 */

import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { validateDiscountCode, getUserDiscountCodes } from '../services/discount';

const router = Router();

// All discount routes require authentication
router.use(authenticate);

/**
 * POST /api/discount/validate
 * Validate a discount code for current user.
 */
router.post('/validate', (req: Request, res: Response): void => {
  const userId = req.user!.userId;
  const { code } = req.body;

  if (!code) {
    res.status(400).json({ error: 'Discount code required' });
    return;
  }

  const result = validateDiscountCode(code, userId);

  if (!result.valid) {
    res.status(400).json({ valid: false, error: result.error });
    return;
  }

  res.json({
    valid: true,
    percentOff: result.discount!.percentOff,
  });
});

/**
 * GET /api/discount/my-codes
 * Get all discount codes for current user.
 */
router.get('/my-codes', (req: Request, res: Response): void => {
  const userId = req.user!.userId;
  const codes = getUserDiscountCodes(userId);

  res.json(
    codes.map((code) => ({
      code: code.code,
      percentOff: code.percentOff,
      used: code.used,
      createdAt: code.createdAt,
    }))
  );
});

export default router;
