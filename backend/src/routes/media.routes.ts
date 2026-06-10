import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { auditMiddleware } from '../middleware/audit.middleware';
import {
  getUsers,
  getConnectors,
  getTasks,
  getStats,
  toggleUserStatus,
} from '../controllers/media.controller';

const router = Router();

router.use(authMiddleware);
router.use(auditMiddleware);

router.get('/users', getUsers);
router.get('/connectors', getConnectors);
router.get('/tasks', getTasks);
router.get('/stats', getStats);
router.patch('/users/:id/toggle-status', toggleUserStatus);

export default router;
