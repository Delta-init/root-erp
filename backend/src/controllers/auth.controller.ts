import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/root/Admin';
import { signAccessToken, signRefreshToken, verifyToken, signSsoToken, verifySsoToken } from '../utils/jwt';
import { AuthRequest } from '../middleware/auth.middleware';

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required' });
      return;
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    if (!admin.isActive) {
      res.status(403).json({ success: false, message: 'Account is disabled' });
      return;
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    // Use updateOne to avoid full-document validation on lastLogin stamp
    await Admin.updateOne({ _id: admin._id }, { $set: { lastLogin: new Date() } });

    const tokenPayload = { id: admin._id.toString(), email: admin.email, role: admin.role };
    const accessToken = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        admin: {
          id: admin._id,
          email: admin.email,
          name: admin.name,
          role: admin.role,
        },
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function refresh(req: Request, res: Response): Promise<void> {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ success: false, message: 'Refresh token required' });
      return;
    }

    const payload = verifyToken(refreshToken);
    if (payload.type !== 'refresh') {
      res.status(401).json({ success: false, message: 'Invalid token type' });
      return;
    }

    const admin = await Admin.findById(payload.id);
    if (!admin || !admin.isActive) {
      res.status(401).json({ success: false, message: 'Admin not found or inactive' });
      return;
    }

    const tokenPayload = { id: admin._id.toString(), email: admin.email, role: admin.role };
    const accessToken = signAccessToken(tokenPayload);

    res.json({ success: true, data: { accessToken } });
  } catch (err: any) {
    res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  // Stateless JWT — client discards tokens
  res.json({ success: true, message: 'Logged out successfully' });
}

// ── SSO: generate a short-lived token for a sub-app ──────────────────────────
export async function generateSsoToken(req: AuthRequest, res: Response): Promise<void> {
  try {
    const admin = await Admin.findById(req.admin!.id).select('-password');
    if (!admin) {
      res.status(404).json({ success: false, message: 'Admin not found' });
      return;
    }
    const token = signSsoToken({
      id: admin._id.toString(),
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });
    res.json({ success: true, data: { ssoToken: token } });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// ── SSO: verify token (called by sub-apps to validate the SSO token) ─────────
export async function verifySso(req: Request, res: Response): Promise<void> {
  try {
    const token = req.query.token as string;
    if (!token) {
      res.status(400).json({ success: false, message: 'Token required' });
      return;
    }
    const payload = verifySsoToken(token);
    res.json({
      success: true,
      data: {
        id: payload.id,
        email: payload.email,
        name: payload.name,
        role: payload.role,
        issuedBy: payload.issuedBy,
      },
    });
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired SSO token' });
  }
}

export async function me(req: AuthRequest, res: Response): Promise<void> {
  try {
    const admin = await Admin.findById(req.admin!.id).select('-password');
    if (!admin) {
      res.status(404).json({ success: false, message: 'Admin not found' });
      return;
    }
    res.json({ success: true, data: admin });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
