import Logo from '../components/Logo.jsx';
import { CONTACT } from '../config/site.js';

export default function Footer() {
  const link = 'inline-flex min-h-11 items-center font-bold text-white transition hover:text-kred';
  return (
    <footer className="relative z-10 border-t-4 border-kred bg-kblack section-pad pb-10 pt-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 md:flex-row md:items-end md:justify-between">
        <div>
          <Logo className="w-40" textClassName="text-5xl" />
          <p className="mt-4 text-base font-semibold text-white/70">Easy to Learn. Impossible to Predict.</p>
        </div>
        <ul className="grid gap-4 text-sm sm:grid-cols-3 sm:gap-10">
          <li>
            <span className="eyebrow mb-1 block text-[0.6rem]">Instagram</span>
            <a className={link} href={CONTACT.instagramUrl} target="_blank" rel="noopener noreferrer">{CONTACT.instagramHandle}</a>
          </li>
          <li>
            <span className="eyebrow mb-1 block text-[0.6rem]">Website</span>
            <a className={link} href={CONTACT.websiteUrl} target="_blank" rel="noopener noreferrer">{CONTACT.website}</a>
          </li>
          <li>
            <span className="eyebrow mb-1 block text-[0.6rem]">Email</span>
            <a className={link} href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </li>
        </ul>
      </div>
      <div className="mx-auto mt-14 flex max-w-7xl flex-col gap-2 border-t border-white/10 pt-6 text-xs font-semibold text-white/45 sm:flex-row sm:justify-between">
        <p>© KALESH. All Rights Reserved.</p>
        <p>One deck. Endless Kalesh.</p>
      </div>
    </footer>
  );
}
