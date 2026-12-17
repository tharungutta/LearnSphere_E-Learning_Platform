import { Router } from 'express';
import { UserRoadmap } from '../models/RoadmapModels.js';
import Course from '../models/Course.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { recordLearningActivity } from '../services/activityService.js';

const router = Router();
router.use(requireAuth);

const CAREER_TEMPLATES = [
  {
    id: 'java-fullstack', title: 'Java Full Stack Developer',
    stages: [
      { title: 'Core Java & OOP Mastery', topics: ['Data Types, Loops & Methods', 'Classes, Objects & Constructors', 'Inheritance, Polymorphism & Interfaces', 'Exception Handling & Generics', 'Collections Framework (List, Map, Set)', 'Streams, Lambdas & File I/O'] },
      { title: 'SQL & Relational Databases', topics: ['SELECT, WHERE & Filtering', 'INNER/LEFT JOINs & Aggregations', 'Subqueries & CTEs', 'Indexes, Constraints & Normalization', 'Transactions & ACID'] },
      { title: 'Modern Frontend & React', topics: ['HTML5 Semantics & Flexbox/Grid', 'JavaScript ES6+, Async/Await & Fetch', 'React Components, Hooks & State', 'TypeScript Types & Routing'] },
      { title: 'Backend APIs & Deployment', topics: ['REST API Design & Status Codes', 'JWT Auth & Role Security', 'Unit & Integration Testing', 'Docker & Cloud Deployment'] },
    ],
  },
  {
    id: 'mern-stack', title: 'MERN Stack Developer',
    stages: [
      { title: 'HTML, CSS & JavaScript Core', topics: ['Responsive Grid & Flexbox', 'DOM Events & LocalStorage', 'Closures, Promises & Async/Await', 'ES6 Modules & Array Methods'] },
      { title: 'React & State Architecture', topics: ['JSX, Props & Hooks (useState, useEffect)', 'Redux Toolkit & Global State', 'React Router & Code Splitting', 'Forms & Validation (Formik/Yup)'] },
      { title: 'Node.js & Express APIs', topics: ['Express Middleware & Error Handling', 'Zod Validation & Rate Limiting', 'JWT + Refresh Token Security', 'Multer File Uploads'] },
      { title: 'MongoDB & Production', topics: ['Mongoose Schemas & Indexes', 'Aggregation Pipelines', 'Automated Testing', 'CI/CD & Production Env'] },
    ],
  },
  {
    id: 'frontend-dev', title: 'Frontend Developer',
    stages: [
      { title: 'Web Foundations', topics: ['Semantic HTML & Accessibility', 'CSS Grid, Flexbox & Variables', 'Responsive Breakpoints'] },
      { title: 'JavaScript & DOM', topics: ['Event Loop & Promises', 'Fetch API & Error Handling', 'Browser Storage & Performance'] },
      { title: 'React & TypeScript', topics: ['Component Patterns & Custom Hooks', 'TypeScript Interfaces & Generics', 'Motion & Micro-interactions'] },
    ],
  },
  {
    id: 'backend-dev', title: 'Backend Developer',
    stages: [
      { title: 'Language & Algorithms', topics: ['Arrays, Hashing & Complexity', 'Concurrency & Async I/O', 'Clean Error Handling'] },
      { title: 'SQL & Data Modeling', topics: ['Schema Design & Foreign Keys', 'Joins, Window Functions & Indexing', 'Query Optimization'] },
      { title: 'Distributed APIs & Security', topics: ['REST & WebSockets', 'Auth, Hashing & Rate Limits', 'Caching & Observability'] },
    ],
  },
  {
    id: 'python-dev', title: 'Python Developer',
    stages: [
      { title: 'Python Core & OOP', topics: ['Lists, Dicts, Sets & Comprehensions', 'Functions, Decorators & Generators', 'Classes, Inheritance & Modules'] },
      { title: 'Data Structures & Problem Solving', topics: ['Two Pointers & Sliding Window', 'Recursion, Trees & Graphs', 'Dynamic Programming'] },
      { title: 'SQL, APIs & Automation', topics: ['SQLite/PostgreSQL Integration', 'REST APIs & CLI Tools', 'Pytest & Packaging'] },
    ],
  },
  {
    id: 'data-analyst', title: 'Data Analyst',
    stages: [
      { title: 'SQL Analytics Mastery', topics: ['Aggregations & GROUP BY', 'Multi-table JOINs', 'Window Functions & CTEs'] },
      { title: 'Python Data Processing', topics: ['CSV/JSON Parsing', 'Data Cleaning & Statistics', 'Exploratory Analysis'] },
      { title: 'Dashboards & Storytelling', topics: ['KPI Design', 'Interactive Charts', 'Executive Reporting'] },
    ],
  },
  {
    id: 'software-eng', title: 'Software Engineer',
    stages: [
      { title: 'Systems & C/C++ Core', topics: ['Pointers & Memory Management', 'Recursion & Sorting', 'Stacks, Queues & Trees'] },
      { title: 'Algorithms & Design', topics: ['Graphs & Shortest Paths', 'Dynamic Programming', 'OOP Design Patterns'] },
      { title: 'Full-Stack Engineering', topics: ['SQL & NoSQL Databases', 'REST APIs & Testing', 'Git & CI/CD'] },
    ],
  },
  {
    id: 'sql-dev', title: 'SQL Developer',
    stages: [
      { title: 'Relational Foundations', topics: ['Normalization (1NF–3NF)', 'Primary & Foreign Keys', 'Constraints & Types'] },
      { title: 'Advanced Querying', topics: ['INNER/LEFT/CROSS JOINs', 'Subqueries & CTEs', 'Window Functions (RANK, LAG)'] },
      { title: 'Performance & Transactions', topics: ['B-Tree Indexes & EXPLAIN', 'ACID Transactions & Locks', 'Stored Logic'] },
    ],
  },
  {
    id: 'devops-eng', title: 'DevOps Engineer',
    stages: [
      { title: 'Linux & Git Workflows', topics: ['Shell Scripting & Permissions', 'Networking & SSH', 'Git Branching'] },
      { title: 'Containers & CI/CD', topics: ['Dockerfiles & Compose', 'GitHub Actions Pipelines', 'Artifact Security'] },
      { title: 'Cloud & Monitoring', topics: ['Reverse Proxies & TLS', 'Logs, Metrics & Alerts', 'Zero-Downtime Deploys'] },
    ],
  },
  {
    id: 'ai-ml', title: 'AI and Machine Learning Engineer',
    stages: [
      { title: 'Python & Math Core', topics: ['Linear Algebra & Probability', 'NumPy & Vectorization', 'Data Preprocessing'] },
      { title: 'ML & LLM Engineering', topics: ['Supervised Learning & Metrics', 'Prompt Engineering & RAG', 'Structured AI Outputs'] },
      { title: 'Production AI Apps', topics: ['Streaming APIs & Quotas', 'Evaluation & Guardrails', 'Deployment'] },
    ],
  },
  {
    id: 'cybersecurity', title: 'Cybersecurity Fundamentals',
    stages: [
      { title: 'Networking & OS Core', topics: ['TCP/IP, DNS & TLS', 'Linux Privileges & Firewalls'] },
      { title: 'Web App Security', topics: ['OWASP Top 10', 'XSS, CSRF & SQL Injection', 'CORS & CSP Headers'] },
      { title: 'Auth & Auditing', topics: ['JWT, Bcrypt & Key Rotation', 'Rate Limiting & Log Auditing'] },
    ],
  },
];

router.get('/templates', (_req, res) => {
  res.json({ success: true, templates: CAREER_TEMPLATES });
});

router.post('/generate', asyncHandler(async (req, res) => {
  const { targetRole = 'Java Full Stack Developer', experienceLevel = 'beginner', weeklyStudyHours = 8, targetDays = 30, preferredLanguage = 'English' } = req.body;
  const tpl = CAREER_TEMPLATES.find((t) => t.title === targetRole || t.id === targetRole) || CAREER_TEMPLATES[0];
  const catalog = await Course.find({ status: 'published' }).select('title slug category language spokenLanguage').lean();

  const milestones = tpl.stages.map((stageObj, idx) => {
    const match = catalog.find((c) =>
      c.spokenLanguage === preferredLanguage && stageObj.title.toLowerCase().includes(c.language.toLowerCase())
    ) || catalog.find((c) => stageObj.title.toLowerCase().includes(c.language.toLowerCase())) || catalog[idx % Math.max(1, catalog.length)];

    return {
      id: `m-${idx + 1}`,
      title: stageObj.title,
      stage: `Stage ${idx + 1}`,
      description: `Complete ${stageObj.topics.length} core topics with hands-on labs.`,
      topics: stageObj.topics,
      linkedCourseSlug: match?.slug || '',
      linkedCourseTitle: match?.title || '',
      prerequisites: idx > 0 ? [`m-${idx}`] : [],
      estimatedHours: experienceLevel === 'advanced' ? 4 : experienceLevel === 'intermediate' ? 6 : 10,
      status: idx === 0 ? 'in_progress' : 'locked',
    };
  });

  // Build Day-Wise Study Plan across requested targetDays
  const daysCount = Math.min(90, Math.max(3, Number(targetDays) || 30));
  const flatTopics = milestones.flatMap((m) => m.topics.map((t) => ({ stage: `${m.stage}: ${m.title}`, topic: t })));
  const dayWisePlan = Array.from({ length: daysCount }, (_, i) => {
    const pick = flatTopics[Math.floor((i * flatTopics.length) / daysCount)] || flatTopics[0];
    return {
      day: i + 1,
      stage: pick.stage,
      focusTopic: pick.topic,
      tasks: [
        `Study theory & syntax for "${pick.topic}"`,
        `Practice 1 hands-on exercise in Code/SQL Lab`,
        `Review flashcards or take a 5-minute recap note`,
      ],
    };
  });

  const targetDate = new Date(Date.now() + daysCount * 86400000);
  const roadmap = await UserRoadmap.create({
    user: req.user._id,
    targetRole: tpl.title,
    experienceLevel,
    weeklyStudyHours: Number(weeklyStudyHours),
    targetDays: daysCount,
    preferredLanguage,
    targetDate,
    milestones,
    dayWisePlan,
    progressPercent: 0,
  });

  res.status(201).json({ success: true, roadmap });
}));

router.get('/my-roadmaps', asyncHandler(async (req, res) => {
  const roadmaps = await UserRoadmap.find({ user: req.user._id }).sort('-updatedAt').lean();
  res.json({ success: true, roadmaps });
}));

router.patch('/:id/milestones/:milestoneId', asyncHandler(async (req, res) => {
  const roadmap = await UserRoadmap.findOne({ _id: req.params.id, user: req.user._id });
  if (!roadmap) throw new AppError(404, 'Roadmap not found.');
  const idx = roadmap.milestones.findIndex((m) => m.id === req.params.milestoneId);
  if (idx === -1) throw new AppError(404, 'Milestone not found.');

  const status = ['completed', 'in_progress', 'skipped'].includes(req.body.status) ? req.body.status : 'completed';
  roadmap.milestones[idx].status = status;
  if (status === 'completed') {
    roadmap.milestones[idx].completedAt = new Date();
    if (roadmap.milestones[idx + 1] && roadmap.milestones[idx + 1].status === 'locked') {
      roadmap.milestones[idx + 1].status = 'in_progress';
    }
    await recordLearningActivity({
      userId: req.user._id,
      activityType: 'roadmap_milestone',
      sourceId: `${roadmap._id}:${req.params.milestoneId}`,
      idempotencyKey: `${req.user._id}:rm:${roadmap._id}:${req.params.milestoneId}`,
      durationSeconds: 300,
    });
  }

  const doneCount = roadmap.milestones.filter((m) => m.status === 'completed' || m.status === 'skipped').length;
  roadmap.progressPercent = Math.round((doneCount / Math.max(1, roadmap.milestones.length)) * 100);
  await roadmap.save();
  res.json({ success: true, roadmap });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await UserRoadmap.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.json({ success: true });
}));

export default router;
