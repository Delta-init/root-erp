import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectionOptions: mongoose.ConnectOptions = {
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 10000,
};

function createDb(uri: string, name: string): mongoose.Connection {
  const conn = mongoose.createConnection(uri, connectionOptions);
  conn.on('connected', () => console.log(`[DB] ${name} connected`));
  conn.on('error', (err) => console.error(`[DB] ${name} error:`, err.message));
  conn.on('disconnected', () => console.warn(`[DB] ${name} disconnected`));
  return conn;
}

export const rootDb    = createDb(process.env.ROOT_ERP_DB_URI!,  'root-erp');
export const crmDb     = createDb(process.env.CRM_DB_URI!,       'sales-crm');
export const lmsDb     = createDb(process.env.LMS_DB_URI!,       'lms');
export const mediaDb   = createDb(process.env.MEDIA_DB_URI!,     'media-erp');
export const financeDb = createDb(process.env.FINANCE_DB_URI!,   'finance');
