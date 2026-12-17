import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Check, Award, ShieldCheck, Mail, Compass } from 'lucide-react';
import Layout from '../components/Layout';
import { SpotlightCard } from '../components/Brand';
import { get, post } from '../api/client';
import { setUser, pushToast } from '../store/slices';

export function About() {
  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-accent">Our Mission</span>
          <h1 className="font-display font-bold text-4xl">Engineering education without language barriers</h1>
          <p className="text-muted text-base leading-relaxed">
            TutorTrek pairs top-performing English and Telugu engineering creators with structured curriculum, Video.js & PDF study rooms,
            25-question camera-monitored exams, and instructor-reviewed capstone projects.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          <SpotlightCard className="p-5"><h3 className="font-display font-bold text-lg">Bilingual Clarity</h3><p className="text-sm text-muted mt-1">Learn complex backend, React, and AI concepts in English or Telugu.</p></SpotlightCard>
          <SpotlightCard className="p-5"><h3 className="font-display font-bold text-lg">Verified Faculty</h3><p className="text-sm text-muted mt-1">Instructors submit qualification certificates reviewed by admins before publishing.</p></SpotlightCard>
          <SpotlightCard className="p-5"><h3 className="font-display font-bold text-lg">Proof of Skill</h3><p className="text-sm text-muted mt-1">Certificates unlock only after passing the 25Q exam and shipping a capstone project.</p></SpotlightCard>
        </div>
      </div>
    </Layout>
  );
}

export function Contact() {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  async function submit(e) {
    e.preventDefault();
    try {
      await post('/api/community/contact', form);
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
      dispatch(pushToast({ type: 'success', message: 'Inquiry sent! Admins will review it shortly.' }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    }
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <SpotlightCard className="p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-accent font-bold text-xs uppercase"><Mail className="w-4 h-4" /> Contact TutorTrek</div>
          <h1 className="font-display font-bold text-3xl">Get in touch</h1>
          {sent && <div className="p-3 rounded-xl bg-emerald/15 text-emerald text-xs font-semibold">Thank you! Your inquiry has been logged in our Admin Console.</div>}
          <form onSubmit={submit} className="space-y-3">
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your Name" className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg text-sm" />
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email Address" className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg text-sm" />
            <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Subject" className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg text-sm" />
            <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help?" className="w-full px-3.5 py-2.5 rounded-xl border border-line bg-bg text-sm" />
            <button type="submit" className="w-full py-3 rounded-xl bg-accent text-white font-semibold text-sm">Send Message</button>
          </form>
        </SpotlightCard>
      </div>
    </Layout>
  );
}

export function Paths() {
  const paths = [
    { title: 'Full-Stack Web Architect', lang: 'English + Telugu', steps: ['HTML & CSS Foundations', 'JavaScript Mastery', 'React & TypeScript', 'Node.js & Express APIs'] },
    { title: 'Python & AI Data Track', lang: 'Telugu + English', steps: ['Python Full Course', 'SQL Database Engineering', '25Q Monitored Exam', 'CLI Analytics Capstone'] },
    { title: 'Backend Java Systems', lang: 'Telugu + English', steps: ['Java OOP & Collections', 'SQL & Relational Design', 'Git & CI/CD Workflows', 'Banking Ledger Capstone'] },
  ];
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex items-center gap-2 text-teal font-bold text-xs uppercase"><Compass className="w-4 h-4" /> Career Roadmaps</div>
        <h1 className="font-display font-bold text-3xl">Structured Learning Paths</h1>
        <div className="grid md:grid-cols-3 gap-6">
          {paths.map((p) => (
            <SpotlightCard key={p.title} className="p-6 space-y-4">
              <span className="px-2.5 py-1 rounded-full bg-accent/10 text-accent text-xs font-bold">{p.lang}</span>
              <h3 className="font-display font-bold text-xl">{p.title}</h3>
              <ol className="space-y-2 text-sm text-muted">
                {p.steps.map((s, i) => <li key={s} className="flex gap-2"><span className="font-bold text-ink">{i + 1}.</span>{s}</li>)}
              </ol>
              <Link to="/courses" className="inline-block text-xs font-semibold text-accent hover:underline">Explore matching courses →</Link>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </Layout>
  );
}

export function Pricing() {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  async function selectPlan(plan) {
    if (!user) return navigate('/login');
    if (plan === 'free') return;
    try {
      const res = await post('/api/me/subscribe', { plan, billing: 'monthly' });
      dispatch(setUser(res.user));
      dispatch(pushToast({ type: 'success', message: `Upgraded to ${plan.toUpperCase()} plan!` }));
    } catch (err) {
      dispatch(pushToast({ type: 'error', message: err.message }));
    }
  }

  const plans = [
    { id: 'free', name: 'Starter', price: '₹0', desc: 'Free English & Telugu tracks', perks: ['Free courses & previews', 'Community Q&A forum', 'Timestamped notes'] },
    { id: 'pro', name: 'TutorTrek Pro', price: '₹799/mo', desc: 'All courses + 25Q exams', perks: ['Unlimited course access', '25Q proctored exams', 'Downloadable PDFs & QR certificates'], highlight: true },
    { id: 'ultra', name: 'TutorTrek Ultra', price: '₹1,499/mo', desc: 'Live mentoring + AI tutor', perks: ['Everything in Pro', 'Priority live classes & whiteboard', '1-on-1 capstone code review'] },
  ];

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="font-display font-bold text-4xl">Simple Plans for Serious Learners</h1>
          <p className="text-sm text-muted">Upgrade to Pro or Ultra anytime.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((p) => (
            <SpotlightCard key={p.id} className={`p-6 flex flex-col gap-4 ${p.highlight ? 'border-accent ring-2 ring-accent/20' : ''}`}>
              <div>
                <h3 className="font-display font-bold text-xl">{p.name}</h3>
                <p className="text-xs text-muted mt-0.5">{p.desc}</p>
              </div>
              <p className="font-display font-extrabold text-3xl">{p.price}</p>
              <ul className="space-y-2 text-sm flex-1">
                {p.perks.map((x) => <li key={x} className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald" /> {x}</li>)}
              </ul>
              <button
                onClick={() => selectPlan(p.id)}
                className={`w-full py-2.5 rounded-xl font-semibold text-sm ${p.highlight ? 'bg-accent text-white' : 'border border-line hover:bg-sunken'}`}
              >
                {user?.plan === p.id ? 'Current Plan' : `Choose ${p.name}`}
              </button>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </Layout>
  );
}

export function Verify() {
  const { code = 'LS-DEMO-2026' } = useParams();
  const [cert, setCert] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    get(`/api/verify/${code}`).then((r) => setCert(r.certificate)).catch((e) => setErr(e.message));
  }, [code]);

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-12">
        <SpotlightCard className="p-8 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald/15 text-emerald flex items-center justify-center">
            <Award className="w-8 h-8" />
          </div>
          {err ? (
            <p className="text-sm text-red-500">{err}</p>
          ) : cert ? (
            <>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald/15 text-emerald text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified TutorTrek Credential
              </span>
              <h1 className="font-display font-bold text-2xl">{cert.recipientName}</h1>
              <p className="text-sm text-muted">Completed <strong>{cert.courseTitle}</strong></p>
              <p className="text-xs text-muted">Instructor: {cert.instructorName} • Exam Score: {cert.scorePercent}% • Code: <code>{cert.code}</code></p>
            </>
          ) : (
            <p className="text-sm text-muted">Verifying certificate...</p>
          )}
        </SpotlightCard>
      </div>
    </Layout>
  );
}
