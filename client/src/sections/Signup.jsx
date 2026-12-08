import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSceneSegment } from '../hooks/useSceneSegment.js';
import { useReveal } from '../hooks/useReveal.js';
import { SEG } from '../lib/sceneState.js';
import CTAButton from '../components/CTAButton.jsx';

const NAME_RE = /^[\p{L}\p{M} .'-]{2,80}$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v) {
  const e = {};
  const name = v.name.replace(/\s+/g, ' ').trim();
  if (!name) e.name = 'Please enter your name.';
  else if (!NAME_RE.test(name)) e.name = 'Please enter a valid name (letters only, 2–80 characters).';

  const mobile = v.mobile.trim();
  const digits = mobile.replace(/\D/g, '');
  if (!mobile) e.mobile = 'Please enter your mobile / WhatsApp number.';
  else if (!/^[+\d\s\-().]+$/.test(mobile) || digits.length < 10 || digits.length > 15)
    e.mobile = 'Please enter a valid mobile number (10–15 digits).';

  const email = v.email.trim();
  if (!email) e.email = 'Please enter your email address.';
  else if (!EMAIL_RE.test(email) || email.length > 254) e.email = 'Please enter a valid email address.';
  return e;
}

function Field({ id, label, error, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-xs font-extrabold uppercase tracking-[0.2em] text-kblack/70">
        {label} <span className="text-kred" aria-hidden="true">*</span>
      </label>
      <input
        id={id}
        name={id}
        required
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-2xl border-2 bg-white px-5 py-4 text-base font-semibold text-kblack placeholder:text-kblack/35 outline-none transition focus:border-kred focus:ring-4 focus:ring-kred/15 ${
          error ? 'border-kred' : 'border-kblack/10 hover:border-kblack/25'
        }`}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-bold text-kred">
          {error}
        </p>
      )}
    </div>
  );
}

export default function Signup() {
  const ref = useRef(null);
  useSceneSegment(ref, SEG.EXPERIENCE_TO_SIGNUP);
  useReveal(ref);

  const [values, setValues] = useState({ name: '', mobile: '', email: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | loading | success
  const [message, setMessage] = useState('');

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
    if (message) setMessage('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === 'loading') return;
    const v = validate(values);
    setErrors(v);
    if (Object.keys(v).length) {
      setMessage('Please fix the highlighted fields.');
      document.getElementById(Object.keys(v)[0])?.focus();
      return;
    }

    setStatus('loading');
    setMessage('');
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus('success');
        setValues({ name: '', mobile: '', email: '' });
        return;
      }
      setStatus('idle');
      setErrors(data.errors || {});
      setMessage(data.message || 'Something went wrong. Please try again.');
    } catch {
      setStatus('idle');
      setMessage('Could not reach the server. Check your connection and try again.');
    }
  };

  return (
    <section id="signup" ref={ref} className="relative section-pad py-[14vh]" aria-labelledby="signup-title">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <div className="text-center lg:text-left">
          <p data-reveal="fade" className="eyebrow mb-5">Early access</p>
          <h2 id="signup-title" data-reveal="lines" className="font-display text-[clamp(2.6rem,6vw,5.75rem)] uppercase display-shadow">
            Be the first to know.
          </h2>
          <p data-reveal="fade" className="mt-6 text-xl font-extrabold">The wait is almost over.</p>
          <p data-reveal="fade" data-delay="0.1" className="mx-auto mt-3 max-w-md text-base font-semibold text-white/75 sm:text-lg lg:mx-0">
            Get on the list and be among the first to experience KALESH.
          </p>
        </div>

        <div data-reveal="scale" className="relative">
          <div className="relative overflow-hidden rounded-[2rem] bg-white p-6 text-kblack shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9)] sm:p-10">
            <div className="absolute inset-x-0 top-0 h-1.5 bg-kred" aria-hidden="true" />
            <AnimatePresence mode="wait" initial={false}>
              {status === 'success' ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, rotateX: -70, y: 30 }}
                  animate={{ opacity: 1, rotateX: 0, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 16 }}
                  className="flex min-h-[26rem] flex-col items-center justify-center text-center"
                  role="status"
                  aria-live="polite"
                >
                  <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-kred text-white shadow-lg shadow-kred/40">
                    <svg width="38" height="38" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <p className="font-display text-[clamp(2rem,4vw,3rem)] uppercase text-kblack">
                    You&rsquo;re in!
                    <br />
                    <span className="text-kred">Get ready for Kalesh.</span>
                  </p>
                  <p className="mt-4 max-w-xs text-sm font-semibold text-kblack/60">
                    We&rsquo;ll send launch news to your email and WhatsApp.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="mt-8 text-xs font-extrabold uppercase tracking-[0.2em] text-kblack/50 underline-offset-4 hover:text-kred hover:underline"
                  >
                    Register someone else
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  onSubmit={onSubmit}
                  noValidate
                  className="flex flex-col gap-5"
                  aria-describedby="signup-note"
                >
                  <Field id="name" label="Your Name" type="text" autoComplete="name" placeholder="e.g. Aarav Sharma" value={values.name} onChange={onChange} error={errors.name} maxLength={80} />
                  <Field id="mobile" label="Mobile / WhatsApp Number" type="tel" inputMode="tel" autoComplete="tel" placeholder="e.g. 98765 43210" value={values.mobile} onChange={onChange} error={errors.mobile} maxLength={20} />
                  <Field id="email" label="Email Address" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={onChange} error={errors.email} maxLength={254} />

                  {message && (
                    <p role="alert" className="rounded-2xl bg-kred/10 px-4 py-3 text-sm font-bold text-kred">
                      {message}
                    </p>
                  )}

                  <CTAButton type="submit" variant="red" className="mt-2 w-full" disabled={status === 'loading'} aria-busy={status === 'loading'}>
                    {status === 'loading' ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-[3px] border-white/40 border-t-white" aria-hidden="true" />
                        Dealing you in…
                      </>
                    ) : (
                      'Count me in!'
                    )}
                  </CTAButton>
                  <p id="signup-note" className="text-center text-xs font-semibold text-kblack/55 sm:text-sm">
                    No spam. Just exciting KALESH updates and launch announcements.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
