import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

async function seed() {
  const uri = process.env.ROOT_ERP_DB_URI || 'mongodb://localhost:27017/root-erp';
  const conn = await mongoose.createConnection(uri).asPromise();

  const adminSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, default: 'superadmin' },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
    createdAt: { type: Date, default: Date.now },
  });

  const Admin = conn.model('Admin', adminSchema, 'admins');

  const existing = await Admin.findOne({ email: 'admin@root.erp' });
  if (existing) {
    console.log('Superadmin already exists: admin@root.erp');
  } else {
    const hashed = await bcrypt.hash('Admin@123', 12);
    await Admin.create({
      email: 'admin@root.erp',
      password: hashed,
      name: 'Super Admin',
      role: 'superadmin',
      isActive: true,
    });
    console.log('Superadmin created: admin@root.erp / Admin@123');
  }

  await conn.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
