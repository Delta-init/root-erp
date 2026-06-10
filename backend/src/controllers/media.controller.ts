import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { mediaDb } from '../config/db';

function paginate(page: any, limit: any) {
  const p = Math.max(1, parseInt(page) || 1);
  const l = Math.min(100, Math.max(1, parseInt(limit) || 20));
  return { skip: (p - 1) * l, limit: l, page: p };
}

export async function getUsers(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit, search, role } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const filter: any = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (role) filter.role = role;
    const [data, total] = await Promise.all([
      mediaDb.collection('users').find(filter).skip(skip).limit(lim).toArray(),
      mediaDb.collection('users').countDocuments(filter),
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

export async function getConnectors(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit, platform, status } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const filter: any = {};
    if (platform) filter.platform = platform;
    if (status) filter.status = status;
    const [data, total] = await Promise.all([
      mediaDb.collection('connectors').find(filter).skip(skip).limit(lim).toArray(),
      mediaDb.collection('connectors').countDocuments(filter),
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

export async function getTasks(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit, status, priority } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const filter: any = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    const [data, total] = await Promise.all([
      mediaDb.collection('project_tasks').find(filter).skip(skip).limit(lim).toArray(),
      mediaDb.collection('project_tasks').countDocuments(filter),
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
    const [users, connectors, tasks] = await Promise.all([
      mediaDb.collection('users').countDocuments(),
      mediaDb.collection('connectors').countDocuments(),
      mediaDb.collection('project_tasks').countDocuments(),
    ]);
    res.json({
      success: true,
      data: { users, connectors, tasks },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function toggleUserStatus(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { ObjectId } = require('mongodb');
    const user = await mediaDb.collection('users').findOne({ _id: new ObjectId(id) });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    const newStatus = !user.is_active;
    await mediaDb.collection('users').updateOne({ _id: new ObjectId(id) }, { $set: { is_active: newStatus } });
    res.json({ success: true, data: { id, is_active: newStatus } });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
