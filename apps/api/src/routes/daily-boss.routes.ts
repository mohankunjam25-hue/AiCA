import { Router } from 'express';
import { getDailyBoss, summonDailyBoss } from '../controllers/daily-boss.controller.js';
import { optionalAuth, authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

// Public / Authenticated route to get today's active AI Boss challenge
router.get('/', optionalAuth, getDailyBoss);

// Authenticated route to summon a fresh AI Boss duel on demand
router.post('/summon', authenticateToken, summonDailyBoss);

export default router;
