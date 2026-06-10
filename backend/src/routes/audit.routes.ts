import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { getAuditLogs } from '../controllers/audit.controller';

const router = Router();

router.get('/', authMiddleware, getAuditLogs);

export default router;
