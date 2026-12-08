import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { Registration } from '../models/Registration.js';
import { validateRegistration } from '../utils/validation.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in a few minutes.' },
});

function duplicateMessage(existing, value) {
  if (existing.email === value.email && existing.mobile === value.mobile)
    return { message: "You're already on the list! We'll be in touch soon.", field: null };
  if (existing.email === value.email)
    return { message: 'This email is already registered for early access.', field: 'email' };
  return { message: 'This mobile number is already registered for early access.', field: 'mobile' };
}

router.post('/', limiter, async (req, res) => {
  const { errors, value, valid } = validateRegistration(req.body);
  if (!valid) return res.status(400).json({ message: 'Please fix the highlighted fields.', errors });

  const existing = await Registration.findOne({ $or: [{ email: value.email }, { mobile: value.mobile }] }).lean();
  if (existing) {
    const { message, field } = duplicateMessage(existing, value);
    return res.status(409).json({ message, errors: field ? { [field]: message } : {} });
  }

  try {
    await Registration.create(value);
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ message: "You're already on the list! We'll be in touch soon.", errors: {} });
    }
    throw err;
  }
  res.status(201).json({ message: "YOU'RE IN! GET READY FOR KALESH." });
});

export default router;
