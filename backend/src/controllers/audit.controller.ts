import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { AuditLog } from '../models/root/AuditLog';

function paginate(page: any, limit: any) {
  const p = Math.max(1, parseInt(page) || 1);
  const l = Math.min(100, Math.max(1, parseInt(limit) || 20));
  return { skip: (p - 1) * l, limit: l, page: p };
}

export async function getAuditLogs(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit, action, adminId, from, to } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);

    const filter: any = {};
    if (action) filter.action = { $regex: action, $options: 'i' };
    if (adminId) filter.adminId = adminId;
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from as string);
      if (to) filter.createdAt.$lte = new Date(to as string);
    }

    const [data, total] = await Promise.all([
      AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(lim).lean(),
      AuditLog.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data,
      pagination: { page: p, limit: lim, total, pages: Math.ceil(total / lim) },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
