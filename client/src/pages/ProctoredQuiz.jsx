import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Camera, Mic, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';
import Layout from '../components/Layout';
import { SpotlightCard } from '../components/Brand';
import { get, post } from '../api/client';

export default function ProctoredQuiz() {
  const { slug } = useParams();
  const videoRef = useRef(null);
  const [courseId, setCourseId] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [started, setStarted] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [tabWarnings, setTabWarnings] = useState(0);
  const [result, setResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30 * 60);

  useEffect(() => {
    get(`/api/learn/${slug}`).then((r) => {
      setCourseId(r.course?._id);
      setQuiz(r.course?.quiz);
      setAnswers(new Array(r.course?.quiz?.questions?.length || 25).fill(-1));
    }).catch(() => {});
  }, [slug]);

  useEffect(() => {
    if (!started || result) return;
    const onVis = () => { if (document.hidden) setTabWarnings((w) => w + 1); };
    document.addEventListener('visibilitychange', onVis);
    const id = setInterval(() => setTimeLeft((t) => (t > 0 ? t - 1 : 0)), 1000);
    return () => { document.removeEventListener('visibilitychange', onVis); clearInterval(id); };
  }, [started, result]);

  async function enableProctoring() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraActive(true);
      setMicActive(true);
    } catch {}
    setStarted(true);
  }

  async function submitExam() {
    if (!courseId) return;
    const res = await post(`/api/learn/${courseId}/quiz`, { answers, tabWarnings, cameraActive, micActive });
    setResult(res.attempt);
  }

  if (!quiz) return <Layout><div className="max-w-3xl mx-auto p-12 text-center text-muted">Loading 25Q Exam...</div></Layout>;

  return (
    <Layout hideFooter>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-5">
          {!started ? (
            <SpotlightCard className="p-8 space-y-4">
              <span className="px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-bold">Proctored Exam Environment</span>
              <h1 className="font-display font-bold text-2xl">{quiz.title}</h1>
              <p className="text-sm text-muted">
                25 questions • {quiz.durationMin || 30} minutes • Passing score {quiz.passingPercent || 70}%. Camera, microphone, and tab-switch monitoring are active during the exam.
              </p>
              <button onClick={enableProctoring} className="px-6 py-3 rounded-xl bg-accent text-white font-semibold text-sm">
                Enable Camera/Mic & Start 25Q Exam
              </button>
            </SpotlightCard>
          ) : result ? (
            <SpotlightCard className="p-8 text-center space-y-4">
              <CheckCircle2 className={`w-12 h-12 mx-auto ${result.passed ? 'text-emerald' : 'text-signal'}`} />
              <h2 className="font-display font-bold text-3xl">{result.percent}% ({result.score}/{result.total})</h2>
              <p className="text-sm text-muted">{result.passed ? 'Congratulations! You passed the proctored assessment.' : 'Score below passing threshold. Review and retry.'}</p>
              <Link to={`/learn/${slug}`} className="inline-block px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold">
                Return to Learning Studio
              </Link>
            </SpotlightCard>
          ) : (
            <div className="space-y-4">
              {quiz.questions?.map((q, qi) => (
                <SpotlightCard key={qi} className="p-5 space-y-3">
                  <p className="font-semibold text-sm">{qi + 1}. {q.prompt}</p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oi) => (
                      <button
                        key={oi}
                        onClick={() => {
                          const next = [...answers];
                          next[qi] = oi;
                          setAnswers(next);
                        }}
                        className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition ${
                          answers[qi] === oi ? 'border-accent bg-accent/15 font-semibold text-accent' : 'border-line hover:bg-sunken'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </SpotlightCard>
              ))}
              <button onClick={submitExam} className="w-full py-3.5 rounded-xl bg-emerald text-white font-semibold text-sm">
                Submit 25-Question Exam
              </button>
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <SpotlightCard className="p-4 space-y-3 sticky top-20">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="inline-flex items-center gap-1"><Clock className="w-4 h-4 text-accent" /> {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</span>
              <span className="inline-flex items-center gap-1 text-signal"><ShieldAlert className="w-4 h-4" /> Warnings: {tabWarnings}</span>
            </div>
            <video ref={videoRef} autoPlay muted playsInline className="w-full aspect-video rounded-xl bg-slate-950 object-cover" />
            <div className="flex items-center justify-between text-xs">
              <span className={`inline-flex items-center gap-1 ${cameraActive ? 'text-emerald' : 'text-muted'}`}><Camera className="w-3.5 h-3.5" /> {cameraActive ? 'Camera Live' : 'Cam Standby'}</span>
              <span className={`inline-flex items-center gap-1 ${micActive ? 'text-emerald' : 'text-muted'}`}><Mic className="w-3.5 h-3.5" /> {micActive ? 'Mic Active' : 'Mic Standby'}</span>
            </div>
          </SpotlightCard>
        </aside>
      </div>
    </Layout>
  );
}
