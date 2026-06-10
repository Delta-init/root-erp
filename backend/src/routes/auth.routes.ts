import { Router } from 'express';
import { login, refresh, logout, me, generateSsoToken, verifySso } from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', authMiddleware, me);

// SSO routes
router.post('/generate-sso-token', authMiddleware, generateSsoToken); // requires auth
router.get('/verify-sso-token', verifySso);                           // public — called by sub-apps

export default router;
