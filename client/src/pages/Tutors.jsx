import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Award, BookOpen, Star, Search } from 'lucide-react';
import Layout from '../components/Layout';
import CourseCard from '../components/CourseCard';
import { SpotlightCard } from '../components/Brand';
import { get } from '../api/client';

export function TutorsList() {
  const [tutors, setTutors] = useState([]);
  const [specialty, setSpecialty] = useState('all');
  const [q, setQ] = useState('');

  useEffect(() => {
    const qs = new URLSearchParams();
    if (specialty !== 'all') qs.set('specialty', specialty);
    if (q) qs.set('q', q);
    get(`/api/tutors?${qs.toString()}`).then((r) => setTutors(r.tutors || [])).catch(() => {});
  }, [specialty, q]);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal">Verified Faculty</span>
            <h1 className="font-display font-bold text-3xl mt-1">TutorTrek Instructor Directory</h1>
            <p className="text-sm text-muted mt-1">Every tutor is credential-verified by TutorTrek administrators before publishing courses.</p>
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-muted absolute left-3 top-3" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tutors..." className="pl-9 pr-3 py-2 rounded-xl border border-line bg-raised text-sm" />
            </div>
            <select value={specialty} onChange={(e) => setSpecialty(e.target.value)} className="px-3 py-2 rounded-xl border border-line bg-raised text-sm">
              <option value="all">All Specialties</option>
              <option value="Backend">Backend</option>
              <option value="Frontend">Frontend & React</option>
              <option value="Python">Python & Data</option>
            </select>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {tutors.map((t) => (
            <SpotlightCard key={t.id} className="p-6 flex flex-col gap-4">
              <div className="flex items-center gap-3.5">
                {t.avatar ? (
                  <img src={t.avatar} alt={t.name} className="w-14 h-14 rounded-2xl object-cover" />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-teal text-white font-display font-bold text-xl flex items-center justify-center">
                    {t.name?.[0]}
                  </div>
                )}
                <div>
                  <h3 className="font-display font-bold text-lg">{t.name}</h3>
                  <p className="text-xs font-semibold text-teal">{t.specialty || 'Engineering Instructor'}</p>
                </div>
              </div>
              <p className="text-sm text-muted line-clamp-3">{t.bio || t.headline}</p>
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-line text-center text-xs">
                <div><p className="font-bold text-sm">{t.courseCount}</p><p className="text-muted">Courses</p></div>
                <div><p className="font-bold text-sm">{t.experienceYears || 5}y</p><p className="text-muted">Experience</p></div>
                <div><p className="font-bold text-sm inline-flex items-center gap-0.5"><Star className="w-3.5 h-3.5 fill-signal text-signal" /> {t.avgRating}</p><p className="text-muted">Rating</p></div>
              </div>
              <Link to={`/tutors/${t.id}`} className="w-full py-2.5 rounded-xl border border-accent text-accent text-xs font-semibold text-center hover:bg-accent hover:text-white transition">
                View Tutor Profile & Courses
              </Link>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </Layout>
  );
}

export function TutorDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    get(`/api/tutors/${id}`).then(setData).catch(() => {});
  }, [id]);

  if (!data?.tutor) return <Layout><div className="max-w-4xl mx-auto p-12 text-center text-muted">Loading tutor profile...</div></Layout>;
  const { tutor, courses = [] } = data;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <SpotlightCard className="p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent to-teal text-white font-display font-bold text-3xl flex items-center justify-center shrink-0">
            {tutor.name?.[0]}
          </div>
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display font-bold text-2xl sm:text-3xl">{tutor.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald/15 text-emerald text-xs font-bold inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5" /> Verified Tutor
              </span>
            </div>
            <p className="text-sm font-semibold text-teal">{tutor.specialty} • {tutor.experienceYears || 5}+ years experience</p>
            <p className="text-sm text-muted max-w-3xl">{tutor.bio || tutor.headline}</p>
          </div>
        </SpotlightCard>

        <div>
          <h2 className="font-display font-bold text-2xl mb-4 inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-accent" /> Published Courses ({courses.length})
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((c) => <CourseCard key={c._id} course={c} />)}
          </div>
        </div>
      </div>
    </Layout>
  );
}
