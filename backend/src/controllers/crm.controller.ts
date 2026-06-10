import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { crmDb } from '../config/db';

function paginate(page: any, limit: any) {
  const p = Math.max(1, parseInt(page) || 1);
  const l = Math.min(100, Math.max(1, parseInt(limit) || 20));
  return { skip: (p - 1) * l, limit: l, page: p };
}

export async function getUsers(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit, search, status } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const filter: any = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) filter.status = status;
    const [data, total] = await Promise.all([
      crmDb.collection('users').find(filter).skip(skip).limit(lim).toArray(),
      crmDb.collection('users').countDocuments(filter),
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

export async function getLeads(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit, search, status, source } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const filter: any = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) filter.status = status;
    if (source) filter.source = source;
    const [data, total] = await Promise.all([
      crmDb.collection('leads').find(filter).sort({ createdAt: -1 }).skip(skip).limit(lim).toArray(),
      crmDb.collection('leads').countDocuments(filter),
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

export async function getCallLogs(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit, callType } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const filter: any = {};
    if (callType) filter.callType = callType;
    const [data, total] = await Promise.all([
      crmDb.collection('calllogs').find(filter).sort({ callDate: -1 }).skip(skip).limit(lim).toArray(),
      crmDb.collection('calllogs').countDocuments(filter),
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

export async function getStats(req: AuthRequest, res: Response): Promise<void> {
  try {
    const [users, leads, calls, leadsByStatus] = await Promise.all([
      crmDb.collection('users').countDocuments(),
      crmDb.collection('leads').countDocuments(),
      crmDb.collection('calllogs').countDocuments(),
      crmDb.collection('leads').aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]).toArray(),
    ]);
    res.json({
      success: true,
      data: { users, leads, calls, leadsByStatus },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function toggleUserStatus(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { ObjectId } = require('mongodb');
    const user = await crmDb.collection('users').findOne({ _id: new ObjectId(id) });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    await crmDb.collection('users').updateOne({ _id: new ObjectId(id) }, { $set: { status: newStatus } });
    res.json({ success: true, data: { id, status: newStatus } });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
