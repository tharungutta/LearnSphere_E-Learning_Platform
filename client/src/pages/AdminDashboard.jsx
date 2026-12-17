import { Suspense, lazy, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { ShieldCheck, Users, BookOpen, Mail, Check, X, FileText } from 'lucide-react';
import Layout from '../components/Layout';
import { SpotlightCard, NumberTicker } from '../components/Brand';
import { get, patch, del } from '../api/client';
import { pushToast } from '../store/slices';

const AdminAnalyticsChart = lazy(() => import('../components/AdminAnalyticsChart'));

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const [tab, setTab] = useState('analytics');
  const [overview, setOverview] = useState(null);
  const [instructors, setInstructors] = useState([]);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  async function loadAll() {
    const [ov, inst, usr, crs, inq] = await Promise.all([
      get('/api/admin/overview'),
      get('/api/admin/instructors'),
      get('/api/admin/users'),
      get('/api/admin/courses'),
      get('/api/admin/inquiries'),
    ]);
    setOverview(ov);
    setInstructors(inst.instructors || []);
    setUsers(usr.users || []);
    setCourses(crs.courses || []);
    setInquiries(inq.inquiries || []);
  }

  useEffect(() => { loadAll().catch(() => {}); }, []);

  async function reviewInstructor(id, status) {
    await patch(`/api/admin/instructors/${id}`, { status });
    dispatch(pushToast({ type: 'success', message: `Instructor marked ${status}` }));
    loadAll();
  }

  async function toggleUserStatus(id, current) {
    const status = current === 'suspended' ? 'active' : 'suspended';
    await patch(`/api/admin/users/${id}`, { status });
    loadAll();
  }

  async function removeCourse(id) {
    await del(`/api/admin/courses/${id}`);
    dispatch(pushToast({ type: 'success', message: 'Course removed' }));
    loadAll();
  }

  async function resolveInquiry(id) {
    await patch(`/api/admin/inquiries/${id}`, { status: 'resolved' });
    loadAll();
  }

  if (!overview) return <Layout><div className="max-w-5xl mx-auto p-12 text-center text-muted">Loading Admin Console...</div></Layout>;
  const { stats, charts } = overview;

  return (
    <Layout hideFooter fullWidth>
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-1 rounded-full bg-signal/15 text-signal text-xs font-bold inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Admin Console
            </span>
            <h1 className="font-display font-bold text-3xl mt-1">Platform Governance & Analytics</h1>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'analytics', label: 'Analytics' },
              { id: 'instructors', label: `Review Queue (${stats.pendingInstructors})` },
              { id: 'users', label: 'Learners' },
              { id: 'courses', label: 'Courses' },
              { id: 'inquiries', label: `Inquiries (${stats.openInquiries})` },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
                  tab === t.id ? 'bg-signal text-white' : 'border border-line bg-raised hover:bg-sunken'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SpotlightCard className="p-4"><p className="text-xs text-muted">Students</p><p className="font-display font-bold text-2xl mt-1"><NumberTicker value={stats.totalUsers} /></p></SpotlightCard>
          <SpotlightCard className="p-4"><p className="text-xs text-muted">Courses</p><p className="font-display font-bold text-2xl mt-1"><NumberTicker value={stats.totalCourses} /></p></SpotlightCard>
          <SpotlightCard className="p-4"><p className="text-xs text-muted">Pending Tutors</p><p className="font-display font-bold text-2xl mt-1 text-signal"><NumberTicker value={stats.pendingInstructors} /></p></SpotlightCard>
          <SpotlightCard className="p-4"><p className="text-xs text-muted">Total Revenue</p><p className="font-display font-bold text-2xl mt-1 text-emerald">₹<NumberTicker value={stats.totalRevenue} /></p></SpotlightCard>
        </div>

        {tab === 'analytics' && (
          <div className="space-y-6">
            <Suspense fallback={<div className="p-6 text-xs text-muted">Loading analytics charts...</div>}>
              <AdminAnalyticsChart charts={charts} />
            </Suspense>

            <SpotlightCard className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-lg flex items-center gap-2"><Users className="w-5 h-5 text-accent" /> Real Student Activity</h2>
                  <p className="text-xs text-muted">Registered learners, courses enrolled/bought, and total minutes studied on the platform.</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-bold">{(overview.realLearners || []).length} Learners</span>
              </div>

              {(overview.realLearners || []).length === 0 ? (
                <p className="text-sm text-muted py-4 text-center">No real student accounts have logged in yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-line text-muted uppercase tracking-wider">
                        <th className="py-2.5 pr-4">Learner</th>
                        <th className="py-2.5 pr-4">Courses Bought / Enrolled</th>
                        <th className="py-2.5 pr-4">Minutes Studied</th>
                        <th className="py-2.5 pr-4">XP</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {(overview.realLearners || []).map((l) => (
                        <tr key={l._id} className="hover:bg-sunken/40">
                          <td className="py-3 pr-4">
                            <p className="font-bold text-sm">{l.name}</p>
                            <p className="text-muted">{l.email}</p>
                          </td>
                          <td className="py-3 pr-4">
                            <span className="font-bold text-accent">{l.enrolledCount}</span> {l.enrolledCount === 1 ? 'course' : 'courses'}
                            {l.courseTitles?.length > 0 && (
                              <p className="text-[11px] text-muted truncate max-w-xs" title={l.courseTitles.join(', ')}>
                                {l.courseTitles.join(', ')}
                              </p>
                            )}
                          </td>
                          <td className="py-3 pr-4 font-semibold text-teal">{l.studiedMinutes} min</td>
                          <td className="py-3 pr-4 font-semibold">{l.xp} XP</td>
                          <td className="py-3">
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${l.status === 'active' ? 'bg-emerald/15 text-emerald' : 'bg-red-500/15 text-red-500'}`}>
                              {l.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </SpotlightCard>
          </div>
        )}

        {tab === 'instructors' && (
          <SpotlightCard className="p-6 space-y-3">
            <h2 className="font-display font-bold text-xl">Instructor Review Queue</h2>
            {instructors.map((inst) => (
              <div key={inst._id} className="p-4 rounded-xl border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-sm">{inst.name}</p>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      inst.status === 'active' ? 'bg-emerald/15 text-emerald' : inst.status === 'pending' ? 'bg-signal/15 text-signal' : 'bg-red-500/15 text-red-500'
                    }`}>{inst.status}</span>
                  </div>
                  <p className="text-xs text-muted">{inst.email} • {inst.specialty} ({inst.experienceYears}y exp)</p>
                  {inst.certFile && (
                    <a href={inst.certFile} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-accent font-semibold underline">
                      <FileText className="w-3.5 h-3.5" /> Inspect Uploaded Certificate
                    </a>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => reviewInstructor(inst._id, 'active')} className="px-3 py-1.5 rounded-lg bg-emerald text-white text-xs font-semibold inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button onClick={() => reviewInstructor(inst._id, 'rejected')} className="px-3 py-1.5 rounded-lg border border-red-500/40 text-red-500 text-xs font-semibold inline-flex items-center gap-1">
                    <X className="w-3.5 h-3.5" /> Block
                  </button>
                </div>
              </div>
            ))}
          </SpotlightCard>
        )}

        {tab === 'users' && (
          <SpotlightCard className="p-6 space-y-3">
            <h2 className="font-display font-bold text-xl flex items-center gap-2"><Users className="w-5 h-5 text-accent" /> Learners & Accounts</h2>
            {users.filter((u) => !u.isDemo).map((u) => (
              <div key={u._id} className="p-3 rounded-xl border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-bold text-sm">{u.name} <span className="text-xs font-normal text-muted">({u.role})</span></p>
                  <p className="text-muted">{u.email} • {u.enrolledCount || 0} courses • {u.studiedMinutes || 0} min studied • {u.xp || 0} XP</p>
                  {u.courseTitles?.length > 0 && (
                    <p className="text-[11px] text-muted mt-0.5 truncate max-w-xl">Enrolled: {u.courseTitles.join(', ')}</p>
                  )}
                </div>
                <button onClick={() => toggleUserStatus(u._id, u.status)} className="px-3 py-1.5 rounded-lg border border-line font-semibold hover:bg-sunken shrink-0">
                  {u.status === 'suspended' ? 'Unblock' : 'Suspend'}
                </button>
              </div>
            ))}
          </SpotlightCard>
        )}

        {tab === 'courses' && (
          <SpotlightCard className="p-6 space-y-3">
            <h2 className="font-display font-bold text-xl flex items-center gap-2"><BookOpen className="w-5 h-5 text-teal" /> Published Courses</h2>
            {courses.map((c) => (
              <div key={c._id} className="p-3 rounded-xl border border-line flex items-center justify-between text-xs">
                <div><p className="font-bold">{c.title}</p><p className="text-muted">{c.category} • {c.spokenLanguage} • ₹{c.price}</p></div>
                <button onClick={() => removeCourse(c._id)} className="px-3 py-1.5 rounded-lg text-red-500 border border-red-500/30 font-semibold">Delete</button>
              </div>
            ))}
          </SpotlightCard>
        )}

        {tab === 'inquiries' && (
          <SpotlightCard className="p-6 space-y-3">
            <h2 className="font-display font-bold text-xl flex items-center gap-2"><Mail className="w-5 h-5 text-signal" /> Contact Inquiries</h2>
            {inquiries.map((inq) => (
              <div key={inq._id} className="p-4 rounded-xl border border-line flex items-start justify-between gap-4 text-xs">
                <div>
                  <p className="font-bold">{inq.subject} <span className="text-muted font-normal">from {inq.name} ({inq.email})</span></p>
                  <p className="text-muted mt-1">{inq.message}</p>
                </div>
                {inq.status === 'open' ? (
                  <button onClick={() => resolveInquiry(inq._id)} className="px-3 py-1.5 rounded-lg bg-emerald text-white font-semibold shrink-0">Resolve</button>
                ) : (
                  <span className="text-emerald font-bold">Resolved</span>
                )}
              </div>
            ))}
          </SpotlightCard>
        )}
      </div>
    </Layout>
  );
}
