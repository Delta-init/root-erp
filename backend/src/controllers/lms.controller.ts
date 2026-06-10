import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { lmsDb } from '../config/db';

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
      lmsDb.collection('users').find(filter).skip(skip).limit(lim).toArray(),
      lmsDb.collection('users').countDocuments(filter),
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

export async function getCourses(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit, search, status } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const filter: any = {};
    if (search) filter.title = { $regex: search, $options: 'i' };
    if (status) filter.status = status;
    const [data, total] = await Promise.all([
      lmsDb.collection('courses').find(filter).skip(skip).limit(lim).toArray(),
      lmsDb.collection('courses').countDocuments(filter),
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

export async function getEnrollments(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit, status } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const filter: any = {};
    if (status) filter.status = status;
    const [data, total] = await Promise.all([
      lmsDb.collection('enrollments').find(filter).skip(skip).limit(lim).toArray(),
      lmsDb.collection('enrollments').countDocuments(filter),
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

export async function getLiveClasses(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit, status } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const filter: any = {};
    if (status) filter.status = status;
    const [data, total] = await Promise.all([
      lmsDb.collection('liveclasses').find(filter).sort({ scheduledStart: -1 }).skip(skip).limit(lim).toArray(),
      lmsDb.collection('liveclasses').countDocuments(filter),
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
    const [users, courses, enrollments, liveClasses] = await Promise.all([
      lmsDb.collection('users').countDocuments(),
      lmsDb.collection('courses').countDocuments(),
      lmsDb.collection('enrollments').countDocuments(),
      lmsDb.collection('liveclasses').countDocuments(),
    ]);
    res.json({
      success: true,
      data: { users, courses, enrollments, liveClasses },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function toggleUserStatus(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { ObjectId } = require('mongodb');
    const user = await lmsDb.collection('users').findOne({ _id: new ObjectId(id) });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    const newStatus = !user.isActive;
    await lmsDb.collection('users').updateOne({ _id: new ObjectId(id) }, { $set: { isActive: newStatus } });
    res.json({ success: true, data: { id, isActive: newStatus } });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
