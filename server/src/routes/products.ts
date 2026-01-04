/**
 * Product routes: list and get products.
 * Products are seeded at server start.
 */

import { Router, Request, Response } from 'express';
import { store } from '../store';

const router = Router();

/**
 * GET /api/products
 * List all products.
 */
router.get('/', (_req: Request, res: Response): void => {
  const products = Array.from(store.products.values());
  res.json(products);
});

/**
 * GET /api/products/:id
 * Get single product by ID.
 */
router.get('/:id', (req: Request, res: Response): void => {
  const product = store.products.get(req.params.id);

  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  res.json(product);
});

export default router;
