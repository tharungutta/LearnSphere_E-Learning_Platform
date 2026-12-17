// Cinematic sign-in shell. Keep your existing Formik/Redux logic: drop it inside <AuthLayout>.
import { Link } from 'react-router-dom';
import { useField } from 'formik';
import Crystal from './Crystal';

const ROLES = [['Student', '/login'], ['Instructor', '/instructors/login'], ['Admin', '/admin/login']];

export function Mark({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 26 26" className={className}><rect x="3" y="2" width="10" height="22" rx="2" fill="currentColor" /><rect x="15" y="14" width="8" height="10" rx="2" fill="rgb(var(--lime))" /></svg>
  );
}

export default function AuthLayout({ role = 'Student', title, subtitle, children, footer, quote = 'The labs taught me more than my final year did.' }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[7fr_5fr]">
      <div className="relative flex min-h-[40vh] flex-col justify-between overflow-hidden bg-[#0a0b10] p-8 text-[#f3efe6] lg:min-h-screen lg:p-11">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(500px 360px at 50% 55%, rgb(109 115 255 / .35), transparent 70%)' }} />
        <Crystal mode="auth" className="absolute inset-0 h-full w-full" />
        <Link to="/" className="relative flex items-center gap-2.5 font-display text-[17px] font-bold"><Mark />LearnSphere</Link>
        <p className="relative max-w-[19ch] font-display text-[28px] font-light leading-[1.15] tracking-tight">{quote}</p>
      </div>

      <div className="relative flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-[6vw]">
        <Link to="/" className="absolute right-6 top-6 rounded-full border border-line bg-raised px-3.5 py-1.5 text-xs font-semibold text-muted transition hover:text-ink">
          ← Home
        </Link>
        <div className="mx-auto w-full max-w-md">
          <h1 className="font-display text-[42px] font-bold leading-none">{title}</h1>
          {subtitle && <p className="mb-8 mt-2 text-muted">{subtitle}</p>}
          {children}
          {footer && <div className="mt-6 text-sm text-muted [&_a]:font-medium [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4">{footer}</div>}
          <div className="mt-10 flex flex-wrap gap-1.5 border-t border-line pt-5 text-xs">
            {ROLES.map(([r, to]) => (
              <Link key={r} to={to} className={`rounded-full border px-3 py-1 transition ${r === role ? 'border-transparent bg-ink text-bg' : 'border-line text-muted hover:text-ink'}`}>{r}</Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Floating-label input bound to Formik. <FloatField name="email" label="Email" type="email" /> */
export function FloatField({ label, ...props }) {
  const [field, meta] = useField(props);
  const err = meta.touched && meta.error;
  return (
    <div className="mb-3.5">
      <div className="relative">
        <input
          id={props.id || props.name} {...field} {...props} placeholder=" "
          aria-invalid={!!err}
          className={`peer w-full rounded-xl border bg-raised px-4 pb-2 pt-6 text-[15px] outline-none transition focus:ring-4 ${err ? 'border-[#d4452f] focus:ring-[#d4452f]/15' : 'border-line focus:border-accent focus:ring-accent/15'}`}
        />
        <label htmlFor={props.id || props.name}
          className="pointer-events-none absolute left-4 top-4 origin-left text-[15px] text-muted transition duration-200 peer-focus:-translate-y-2.5 peer-focus:scale-[.78] peer-[:not(:placeholder-shown)]:-translate-y-2.5 peer-[:not(:placeholder-shown)]:scale-[.78]">
          {label}
        </label>
      </div>
      {err && <p className="mt-1 text-xs text-[#d4452f]">{meta.error}</p>}
    </div>
  );
}

export function AuthSubmit({ loading, children, ...rest }) {
  return (
    <button type="submit" disabled={loading} {...rest}
      className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-lime px-6 py-4 font-semibold text-[#0e1016] transition hover:brightness-95 disabled:opacity-60">
      {loading ? 'Please wait…' : children}
    </button>
  );
}
