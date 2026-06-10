import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { auditMiddleware } from '../middleware/audit.middleware';
import {
  getUsers,
  getLeads,
  getCallLogs,
  getStats,
  toggleUserStatus,
} from '../controllers/crm.controller';

const router = Router();

router.use(authMiddleware);
router.use(auditMiddleware);

router.get('/users', getUsers);
router.get('/leads', getLeads);
router.get('/calllogs', getCallLogs);
router.get('/stats', getStats);
router.patch('/users/:id/toggle-status', toggleUserStatus);

export default router;
