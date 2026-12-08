/**
 * Creates the admin account, or resets its password.
 *   npm run create-admin                      → prompts for the password
 *   npm run create-admin -- --password "..."  → non-interactive
 *   npm run create-admin -- --rename-from old@example.com   → move an existing admin to ADMIN_EMAIL
 * Email defaults to ADMIN_EMAIL (letsplaykalesh@gmail.com).
 */
import readline from 'node:readline/promises';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { config } from '../config.js';
import { connectDB } from '../db.js';
import { Admin } from '../models/Admin.js';

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

const email = (arg('email') || config.adminEmail).toLowerCase();
let password = arg('password') || process.env.ADMIN_PASSWORD;

if (!password) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  password = await rl.question(`Choose a password for ${email} (min 8 characters): `);
  rl.close();
}

if (!password || password.length < 8) {
  console.error('Password must be at least 8 characters.');
  process.exit(1);
}

await connectDB();
const passwordHash = await bcrypt.hash(password, 12);
let existing = await Admin.findOne({ email });
const renameFrom = arg('rename-from')?.toLowerCase();
if (!existing && renameFrom) {
  existing = await Admin.findOne({ email: renameFrom });
  if (existing) {
    existing.email = email;
    console.log(`↪ Moving admin ${renameFrom} → ${email}`);
  } else {
    console.log(`(no admin found for ${renameFrom}; creating a new one)`);
  }
}
if (existing) {
  existing.passwordHash = passwordHash;
  await existing.save();
  console.log(`✔ Password updated for admin ${email}`);
} else {
  await Admin.create({ email, passwordHash });
  console.log(`✔ Admin account created: ${email}`);
}
await mongoose.disconnect();
