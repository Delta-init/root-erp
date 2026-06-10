import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { auditMiddleware } from '../middleware/audit.middleware';
import {
  getUsers,
  getCourses,
  getEnrollments,
  getLiveClasses,
  getStats,
  toggleUserStatus,
} from '../controllers/lms.controller';

const router = Router();

router.use(authMiddleware);
router.use(auditMiddleware);

router.get('/users', getUsers);
router.get('/courses', getCourses);
router.get('/enrollments', getEnrollments);
router.get('/liveclasses', getLiveClasses);
router.get('/stats', getStats);
router.patch('/users/:id/toggle-status', toggleUserStatus);

export default router;
