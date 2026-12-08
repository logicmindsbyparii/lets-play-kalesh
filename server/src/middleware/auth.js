import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { Admin } from '../models/Admin.js';

export const AUTH_COOKIE = 'kalesh_admin';

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: config.isProd,
    sameSite: 'strict',
    path: '/api/admin',
    maxAge: 8 * 60 * 60 * 1000,
  };
}

// Authentication (valid signed token) + authorisation (admin role, account still exists).
export async function requireAdmin(req, res, next) {
  const token = req.cookies?.[AUTH_COOKIE];
  if (!token) return res.status(401).json({ message: 'Please log in.' });
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    if (payload.role !== 'admin') return res.status(403).json({ message: 'Forbidden.' });
    const admin = await Admin.findById(payload.sub).select('email role').lean();
    if (!admin || admin.role !== 'admin') return res.status(403).json({ message: 'Forbidden.' });
    req.admin = admin;
    next();
  } catch {
    res.clearCookie(AUTH_COOKIE, { ...cookieOptions(), maxAge: undefined });
    return res.status(401).json({ message: 'Session expired. Please log in again.' });
  }
}
