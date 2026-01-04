/**
 * Authentication routes: register and login.
 * Supports admin registration via secret.
 */

import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { store } from '../store';
import { generateToken } from '../middleware/auth';
import { RegisterRequest, LoginRequest, AuthResponse, UserRole } from '../types';

const router = Router();

const ADMIN_SECRET = process.env.ADMIN_SECRET || 'admin-secret-change-me';

/**
 * POST /api/auth/register
 * Create a new user account.
 * Pass adminSecret in body to register as admin.
 */
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, adminSecret } = req.body as RegisterRequest;

    // Validation
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password required' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }

    // Check if email already exists
    if (store.emailToUserId.has(email.toLowerCase())) {
      res.status(400).json({ error: 'Email already registered' });
      return;
    }

    // Determine role based on admin secret
    const role: UserRole = adminSecret === ADMIN_SECRET ? 'admin' : 'user';

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const userId = store.generateId('user_');
    const user = {
      id: userId,
      email: email.toLowerCase(),
      passwordHash,
      role,
      createdAt: new Date(),
    };

    store.users.set(userId, user);
    store.emailToUserId.set(email.toLowerCase(), userId);

    // Initialize empty cart
    store.carts.set(userId, []);

    // Generate token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const response: AuthResponse = {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };

    console.log(`[Auth] User registered: ${user.email} (${user.role})`);
    res.status(201).json(response);
  } catch (error) {
    console.error('[Auth] Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token.
 */
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body as LoginRequest;

    // Validation
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password required' });
      return;
    }

    // Find user by email
    const userId = store.emailToUserId.get(email.toLowerCase());
    if (!userId) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const user = store.users.get(userId);
    if (!user) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Generate token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const response: AuthResponse = {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };

    console.log(`[Auth] User logged in: ${user.email}`);
    res.json(response);
  } catch (error) {
    console.error('[Auth] Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

export default router;
