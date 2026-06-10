import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { crmDb, lmsDb, mediaDb, financeDb } from '../config/db';

async function getCrmStats() {
  const users = await crmDb.collection('users').countDocuments();
  const leads = await crmDb.collection('leads').countDocuments();
  const calls = await crmDb.collection('calllogs').countDocuments();
  return { users, leads, calls, status: 'online' };
}

async function getLmsStats() {
  const users = await lmsDb.collection('users').countDocuments();
  const courses = await lmsDb.collection('courses').countDocuments();
  const enrollments = await lmsDb.collection('enrollments').countDocuments();
  const liveClasses = await lmsDb.collection('liveclasses').countDocuments();
  return { users, courses, enrollments, liveClasses, status: 'online' };
}

async function getMediaStats() {
  const users = await mediaDb.collection('users').countDocuments();
  const connectors = await mediaDb.collection('connectors').countDocuments();
  const tasks = await mediaDb.collection('project_tasks').countDocuments();
  return { users, connectors, tasks, status: 'online' };
}

async function getFinanceStats() {
  const users    = await financeDb.collection('users').countDocuments();
  const students = await financeDb.collection('students').countDocuments();
  const payments = await financeDb.collection('payments').countDocuments();
  const expenses = await financeDb.collection('expenses').countDocuments();
  const revenueResult = await financeDb
    .collection('payments')
    .aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }])
    .toArray();
  const volume = revenueResult[0]?.total || 0;
  return { users, students, payments, expenses, volume, status: 'online' };
}

function wrapSettled<T>(result: PromiseSettledResult<T>, fallback: any): any {
  if (result.status === 'fulfilled') return result.value;
  return { ...fallback, status: 'offline', error: result.reason?.message || 'Connection failed' };
}

export async function getDashboardStats(req: AuthRequest, res: Response): Promise<void> {
  try {
    const [crmRes, lmsRes, mediaRes, financeRes] = await Promise.allSettled([
      getCrmStats(),
      getLmsStats(),
      getMediaStats(),
      getFinanceStats(),
    ]);

    res.json({
      success: true,
      data: {
        crm:     wrapSettled(crmRes,     { users: 0, leads: 0, calls: 0 }),
        lms:     wrapSettled(lmsRes,     { users: 0, courses: 0, enrollments: 0, liveClasses: 0 }),
        media:   wrapSettled(mediaRes,   { users: 0, connectors: 0, tasks: 0 }),
        finance: wrapSettled(financeRes, { users: 0, students: 0, payments: 0, expenses: 0, volume: 0 }),
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
