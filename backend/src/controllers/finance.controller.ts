import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { financeDb } from '../config/db';

function paginate(page: any, limit: any) {
  const p = Math.max(1, parseInt(page) || 1);
  const l = Math.min(100, Math.max(1, parseInt(limit) || 20));
  return { skip: (p - 1) * l, limit: l, page: p };
}

export async function getStats(req: AuthRequest, res: Response): Promise<void> {
  try {
    const [users, students, payments, expenses, programs, revenueResult] = await Promise.all([
      financeDb.collection('users').countDocuments(),
      financeDb.collection('students').countDocuments(),
      financeDb.collection('payments').countDocuments(),
      financeDb.collection('expenses').countDocuments(),
      financeDb.collection('programs').countDocuments(),
      financeDb
        .collection('payments')
        .aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }])
        .toArray(),
    ]);
    res.json({
      success: true,
      data: { users, students, payments, expenses, programs, volume: revenueResult[0]?.total || 0 },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getUsers(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit, search } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const filter: any = {};
    if (search) {
      filter.$or = [
        { name:     { $regex: search, $options: 'i' } },
        { email:    { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
      ];
    }
    const [data, total] = await Promise.all([
      financeDb.collection('users').find(filter).skip(skip).limit(lim).toArray(),
      financeDb.collection('users').countDocuments(filter),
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

export async function getStudents(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit, search } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const filter: any = {};
    if (search) {
      filter.$or = [
        { name:  { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    const [data, total] = await Promise.all([
      financeDb.collection('students').find(filter).sort({ createdAt: -1 }).skip(skip).limit(lim).toArray(),
      financeDb.collection('students').countDocuments(filter),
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

export async function getPayments(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit, status } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const filter: any = {};
    if (status) filter.status = status;
    const [data, total] = await Promise.all([
      financeDb.collection('payments').find(filter).sort({ date: -1 }).skip(skip).limit(lim).toArray(),
      financeDb.collection('payments').countDocuments(filter),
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

export async function getExpenses(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { page, limit } = req.query;
    const { skip, limit: lim, page: p } = paginate(page, limit);
    const [data, total] = await Promise.all([
      financeDb.collection('expenses').find({}).sort({ date: -1 }).skip(skip).limit(lim).toArray(),
      financeDb.collection('expenses').countDocuments(),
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
