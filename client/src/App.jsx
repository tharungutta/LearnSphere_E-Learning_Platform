import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from './store/slices';
import { SplashScreen } from './components/Brand';

const Landing = lazy(() => import('./pages/Landing'));
const Courses = lazy(() => import('./pages/Courses'));
const CourseDetail = lazy(() => import('./pages/CourseDetail'));
const TutorsList = lazy(() => import('./pages/Tutors').then((m) => ({ default: m.TutorsList })));
const TutorDetail = lazy(() => import('./pages/Tutors').then((m) => ({ default: m.TutorDetail })));
const Community = lazy(() => import('./pages/Community'));
const About = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.About })));
const Contact = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.Contact })));
const Paths = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.Paths })));
const Pricing = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.Pricing })));
const Verify = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.Verify })));

const StudentLogin = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.StudentLogin })));
const InstructorLogin = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.InstructorLogin })));
const AdminLogin = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.AdminLogin })));
const StudentRegister = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.StudentRegister })));
const InstructorRegister = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.InstructorRegister })));

const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const LearningStudio = lazy(() => import('./pages/LearningStudio'));
const ProctoredQuiz = lazy(() => import('./pages/ProctoredQuiz'));
const InstructorDashboard = lazy(() => import('./pages/InstructorDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

const AITutorPage = lazy(() => import('./features/ai-tutor/AITutorPage'));
const CodeStudioPage = lazy(() => import('./features/code-studio/CodeStudioPage'));
const SQLLabPage = lazy(() => import('./features/sql-lab/SQLLabPage'));
const ChallengesPage = lazy(() => import('./features/coding-challenges/ChallengesPage'));
const FlashcardsPage = lazy(() => import('./features/flashcards/FlashcardsPage'));
const RoadmapsPage = lazy(() => import('./features/roadmaps/RoadmapsPage'));
const JavaLabPage = lazy(() => import('./features/java-lab/JavaLabPage'));
const DSAHubPage = lazy(() => import('./features/dsa/DSAHubPage'));
const AetherConcept1 = lazy(() => import('./features/aether/AetherPreviews').then((m) => ({ default: m.AetherConcept1 })));
const AetherConcept2 = lazy(() => import('./features/aether/AetherPreviews').then((m) => ({ default: m.AetherConcept2 })));
const AetherConcept3 = lazy(() => import('./features/aether/AetherPreviews').then((m) => ({ default: m.AetherConcept3 })));

function Protected({ roles, children }) {
  const { user, status } = useSelector((s) => s.auth);
  if (status === 'idle' || status === 'loading') return <SplashScreen label="Verifying session..." />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(fetchMe());
    const base = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
    fetch(`${base}/api/health`).catch(() => {});
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Suspense fallback={<SplashScreen />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:slug" element={<CourseDetail />} />
          <Route path="/tutors" element={<TutorsList />} />
          <Route path="/tutors/:id" element={<TutorDetail />} />
          <Route path="/community" element={<Community />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/paths" element={<Paths />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/verify/:code" element={<Verify />} />

          <Route path="/login" element={<StudentLogin />} />
          <Route path="/register" element={<StudentRegister />} />
          <Route path="/instructors/login" element={<InstructorLogin />} />
          <Route path="/instructors/register" element={<InstructorRegister />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          <Route path="/dashboard" element={<Protected roles={['student', 'admin']}><StudentDashboard /></Protected>} />
          <Route path="/learn/:slug" element={<Protected><LearningStudio /></Protected>} />
          <Route path="/quiz/:slug" element={<Protected><ProctoredQuiz /></Protected>} />

          <Route path="/ai-tutor" element={<Protected><AITutorPage /></Protected>} />
          <Route path="/code-studio" element={<Protected><CodeStudioPage /></Protected>} />
          <Route path="/sql-lab" element={<Protected><SQLLabPage /></Protected>} />
          <Route path="/java-lab" element={<Protected><JavaLabPage /></Protected>} />
          <Route path="/dsa" element={<Protected><DSAHubPage /></Protected>} />
          <Route path="/challenges" element={<Protected><ChallengesPage /></Protected>} />
          <Route path="/flashcards" element={<Protected><FlashcardsPage /></Protected>} />
          <Route path="/roadmaps" element={<Protected><RoadmapsPage /></Protected>} />
          <Route path="/preview/aether-1" element={<AetherConcept1 />} />
          <Route path="/preview/aether-2" element={<AetherConcept2 />} />
          <Route path="/preview/aether-3" element={<AetherConcept3 />} />

          <Route path="/instructor/dashboard" element={<Protected roles={['instructor', 'admin']}><InstructorDashboard /></Protected>} />
          <Route path="/admin/dashboard" element={<Protected roles={['admin']}><AdminDashboard /></Protected>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
