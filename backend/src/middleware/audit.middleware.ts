import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';
import { AuditLog } from '../models/root/AuditLog';

export function auditMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  const mutationMethods = ['POST', 'PATCH', 'PUT', 'DELETE'];
  if (!mutationMethods.includes(req.method)) {
    next();
    return;
  }

  const originalJson = res.json.bind(res);
  res.json = function (body: any) {
    // Fire-and-forget audit log
    AuditLog.create({
      adminId: req.admin?.id,
      adminEmail: req.admin?.email,
      action: `${req.method} ${req.path}`,
      resource: req.path.split('/')[2] || req.path,
      resourceId: req.params?.id,
      details: { body: req.body, query: req.query },
      ipAddress: req.ip || req.headers['x-forwarded-for'],
      userAgent: req.headers['user-agent'],
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
    }).catch((err) => console.error('[Audit] Failed to log:', err.message));

    return originalJson(body);
  };

  next();
}
