import { Router } from 'express';
import { getStats, getUsers, getStudents, getPayments, getExpenses } from '../controllers/finance.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.get('/stats',    authMiddleware, getStats);
router.get('/users',    authMiddleware, getUsers);
router.get('/students', authMiddleware, getStudents);
router.get('/payments', authMiddleware, getPayments);
router.get('/expenses', authMiddleware, getExpenses);

export default router;
