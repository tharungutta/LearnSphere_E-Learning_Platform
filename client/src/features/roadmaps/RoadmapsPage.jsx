import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ReactFlow, Background, Controls } from '@xyflow/react';
import { Compass, CheckCircle2, Sparkles, Calendar } from 'lucide-react';
import Layout from '../../components/Layout';
import { SpotlightCard } from '../../components/Brand';
import { GlassPanel } from '../../components/GlassSystem';
import { get, post, patch } from '../../api/client';
import { pushToast } from '../../store/slices';

export default function RoadmapsPage() {
  const dispatch = useDispatch();
  const [templates, setTemplates] = useState([]);
  const [roadmaps, setRoadmaps] = useState([]);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState({
    targetRole: 'Java Full Stack Developer',
    experienceLevel: 'beginner',
    weeklyStudyHours: 8,
    targetDays: 30,
    preferredLanguage: 'English',
  });

  async function load() {
    const [tpl, my] = await Promise.all([get('/api/roadmaps/templates'), get('/api/roadmaps/my-roadmaps')]);
    setTemplates(tpl.templates || []);
    setRoadmaps(my.roadmaps || []);
    if (my.roadmaps?.[0]) setActive(my.roadmaps[0]);
  }

  useEffect(() => { load().catch(() => {}); }, []);

  async function generate(e) {
    e.preventDefault();
    const res = await post('/api/roadmaps/generate', form);
    setRoadmaps([res.roadmap, ...roadmaps]);
    setActive(res.roadmap);
    dispatch(pushToast({ type: 'success', message: `Generated ${res.roadmap.targetDays}-day roadmap!` }));
  }

  async function completeMilestone(mId) {
    if (!active) return;
    const res = await patch(`/api/roadmaps/${active._id}/milestones/${mId}`, { status: 'completed' });
    setActive(res.roadmap);
    dispatch(pushToast({ type: 'success', message: 'Milestone completed!' }));
  }

  const nodes = (active?.milestones || []).map((m, idx) => ({
    id: m.id,
    position: { x: 30 + idx * 250, y: idx % 2 === 0 ? 35 : 145 },
    data: { label: `${m.stage}: ${m.title}` },
    style: {
      borderRadius: 14,
      padding: 12,
      fontSize: 12,
      fontWeight: 600,
      background: m.status === 'completed' ? '#059669' : m.status === 'in_progress' ? '#0284C7' : '#0F172A',
      color: '#FFFFFF',
      border: '1px solid rgba(191,219,254,0.45)',
      width: 220,
    },
  }));

  const edges = (active?.milestones || []).slice(1).map((m, idx) => ({
    id: `e-${idx}`,
    source: active.milestones[idx].id,
    target: m.id,
    animated: true,
    style: { stroke: '#0284C7', strokeWidth: 2 },
  }));

  return (
    <Layout hideFooter fullWidth workspace="student">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 grid lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-4 xl:col-span-3 space-y-4">
          <SpotlightCard className="p-5 space-y-3">
            <h2 className="font-display font-bold text-lg flex items-center gap-2"><Compass className="w-5 h-5 text-accent" /> In-Depth Roadmap Builder</h2>
            <form onSubmit={generate} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-muted block mb-1">Target Career</label>
                <select value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-line bg-bg text-xs font-semibold">
                  {templates.map((t) => <option key={t.id} value={t.title}>{t.title}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-muted block mb-1">Level</label>
                  <select value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-line bg-bg text-xs">
                    <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-muted block mb-1">Language</label>
                  <select value={form.preferredLanguage} onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-line bg-bg text-xs">
                    <option>English</option><option>Telugu</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-muted block mb-1">Target Days</label>
                  <input type="number" min={3} max={90} value={form.targetDays} onChange={(e) => setForm({ ...form, targetDays: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-line bg-bg text-xs" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-muted block mb-1">Hours / Week</label>
                  <input type="number" min={1} max={60} value={form.weeklyStudyHours} onChange={(e) => setForm({ ...form, weeklyStudyHours: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-line bg-bg text-xs" />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-accent text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Generate Day-Wise Plan
              </button>
            </form>
          </SpotlightCard>

          {roadmaps.length > 0 && (
            <SpotlightCard className="p-4 space-y-2">
              <p className="text-xs font-bold uppercase text-muted">Saved Roadmaps</p>
              {roadmaps.map((r) => (
                <button key={r._id} onClick={() => setActive(r)} className={`w-full text-left p-2.5 rounded-xl text-xs ${active?._id === r._id ? 'bg-accent text-white font-semibold' : 'hover:bg-sunken'}`}>
                  {r.targetRole} ({r.targetDays || 30}d) • {r.progressPercent}%
                </button>
              ))}
            </SpotlightCard>
          )}
        </aside>

        <section className="lg:col-span-8 xl:col-span-9 space-y-5">
          {active ? (
            <>
              <SpotlightCard className="p-5 flex items-center justify-between">
                <div>
                  <h1 className="font-display font-bold text-2xl">{active.targetRole}</h1>
                  <p className="text-xs text-muted">{active.experienceLevel} • {active.targetDays || 30}-Day Plan • {active.progressPercent}% complete</p>
                </div>
              </SpotlightCard>

              <SpotlightCard className="h-64 overflow-hidden">
                <ReactFlow nodes={nodes} edges={edges} fitView>
                  <Background />
                  <Controls />
                </ReactFlow>
              </SpotlightCard>

              {/* Stepped Timeline Constellation of Stage Cards */}
              <div className="relative pl-8 sm:pl-10 space-y-5 before:content-[''] before:absolute before:left-3.5 sm:before:left-4 before:top-4 before:bottom-4 before:w-0.5 before:bg-gradient-to-b before:from-[#65C7F7] before:via-[#F7A8B8] before:to-[#FFD6A5]">
                {active.milestones?.map((m, idx) => (
                  <div key={m.id} className="relative">
                    {/* Numbered Timeline Node */}
                    <div
                      className={`absolute -left-8 sm:-left-10 top-5 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-extrabold shadow-md ring-4 ring-bg ${
                        m.status === 'completed'
                          ? 'bg-emerald text-white'
                          : m.status === 'in_progress'
                            ? 'bg-gradient-to-br from-[#65C7F7] to-[#0284C7] text-white'
                            : 'bg-sunken text-muted border border-line'
                      }`}
                    >
                      {idx + 1}
                    </div>

                    <GlassPanel variant={m.status === 'completed' ? 'prism' : 'opal'} className="p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xs font-bold uppercase tracking-wider text-accent">{m.stage}</span>
                          <h3 className="font-display font-bold text-base">{m.title}</h3>
                        </div>
                        <span className={`capitalize font-semibold px-2.5 py-0.5 rounded-full text-[11px] ${m.status === 'completed' ? 'bg-emerald/15 text-emerald' : m.status === 'in_progress' ? 'bg-accent/15 text-accent' : 'bg-sunken text-muted'}`}>
                          {m.status.replace('_', ' ')}
                        </span>
                      </div>

                      {m.topics?.length > 0 && (
                        <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-muted mt-2 mb-3">
                          {m.topics.map((t) => (
                            <div key={t} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
                              <span>{t}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="pt-3 border-t border-line/50 flex flex-wrap items-center justify-between gap-2">
                        {m.linkedCourseSlug ? (
                          <Link to={`/courses/${m.linkedCourseSlug}`} className="text-xs text-accent hover:underline font-medium">
                            Recommended Course: {m.linkedCourseTitle} →
                          </Link>
                        ) : <span />}
                        {m.status !== 'completed' && (
                          <button onClick={() => completeMilestone(m.id)} className="px-3.5 py-1.5 rounded-xl bg-emerald text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Mark Complete
                          </button>
                        )}
                      </div>
                    </GlassPanel>
                  </div>
                ))}
              </div>

              {/* Day-Wise Concept Breakdown */}
              {active.dayWisePlan?.length > 0 && (
                <SpotlightCard className="p-6 space-y-4">
                  <h2 className="font-display font-bold text-lg flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-teal" /> {active.targetDays || active.dayWisePlan.length}-Day Concept Schedule
                  </h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-1">
                    {active.dayWisePlan.map((d) => (
                      <div key={d.day} className="p-3.5 rounded-xl border border-line bg-sunken/40 text-xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-accent">Day {d.day}</span>
                          <span className="text-[10px] text-muted truncate ml-2">{d.stage}</span>
                        </div>
                        <p className="font-semibold text-ink">{d.focusTopic}</p>
                        <ul className="text-[11px] text-muted space-y-0.5 list-disc pl-3.5">
                          {d.tasks?.map((t, i) => <li key={i}>{t}</li>)}
                        </ul>
                      </div>
                    ))}
                  </div>
                </SpotlightCard>
              )}
            </>
          ) : (
            <SpotlightCard className="p-12 text-center text-sm text-muted">
              Choose your target career and number of days on the left to generate an in-depth day-wise roadmap.
            </SpotlightCard>
          )}
        </section>
      </div>
    </Layout>
  );
}
