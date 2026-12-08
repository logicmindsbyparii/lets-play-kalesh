import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import { Admin } from '../models/Admin.js';
import { Registration } from '../models/Registration.js';
import { requireAdmin, AUTH_COOKIE, cookieOptions } from '../middleware/auth.js';
import { escapeRegex, formatMobile } from '../utils/validation.js';
import { toCsv } from '../utils/csv.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please wait 15 minutes and try again.' },
});

// Used to keep response time similar whether or not the email exists.
const DUMMY_HASH = bcrypt.hashSync('kalesh-dummy-password', 10);

router.post('/login', loginLimiter, async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });

  const admin = await Admin.findOne({ email });
  const ok = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !ok) return res.status(401).json({ message: 'Invalid email or password.' });

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = jwt.sign({ sub: admin.id, role: admin.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
  res.cookie(AUTH_COOKIE, token, cookieOptions());
  res.json({ email: admin.email });
});

router.post('/logout', (req, res) => {
  res.clearCookie(AUTH_COOKIE, { ...cookieOptions(), maxAge: undefined });
  res.json({ ok: true });
});

router.use(requireAdmin);

router.get('/me', (req, res) => res.json({ email: req.admin.email }));

router.get('/stats', async (req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [total, today, last7Days, recent] = await Promise.all([
    Registration.countDocuments(),
    Registration.countDocuments({ createdAt: { $gte: startOfToday } }),
    Registration.countDocuments({ createdAt: { $gte: weekAgo } }),
    Registration.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  res.json({ total, today, last7Days, recent });
});

router.get('/registrations', async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const search = String(req.query.search ?? '').trim().slice(0, 100);

  const filter = {};
  if (search) {
    const re = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: re }, { email: re }, { mobile: re }];
  }

  const [items, total] = await Promise.all([
    Registration.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Registration.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

router.get('/export', async (req, res) => {
  const rows = await Registration.find().sort({ createdAt: -1 }).select('name mobile email').lean();
  // Mobile numbers are server-normalised (+digits only), so they are safe to export as-is;
  // "+91 98765 43210" style spacing keeps Excel from turning them into scientific notation.
  const csv = toCsv(
    ['Name', 'Mobile Number', 'Email'],
    rows.map((r) => [r.name, { raw: formatMobile(r.mobile) }, r.email])
  );
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="kalesh_registrations.csv"');
  res.setHeader('Cache-Control', 'no-store');
  res.send('﻿' + csv); // BOM so Excel opens UTF-8 names correctly
});

export default router;
