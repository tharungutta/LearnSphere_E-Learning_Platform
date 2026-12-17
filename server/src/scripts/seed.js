import mongoose from 'mongoose';
import { env } from '../config/env.js';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Certificate from '../models/Certificate.js';
import Notification from '../models/Notification.js';
import Discussion from '../models/Discussion.js';
import LiveSession from '../models/LiveSession.js';
import Inquiry from '../models/Inquiry.js';
import Enrollment from '../models/Enrollment.js';
import LessonProgress from '../models/LessonProgress.js';
import { DailyLearningActivity } from '../models/ActivityModels.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { getQuizBank } from './quizBank.js';
import { syncDriveFolders } from '../services/driveSyncService.js';

const arvindData = JSON.parse(readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'arvindDriveData.json'), 'utf8'));

const yt = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const credit = (ch, views) => `Top-rated masterclass by ${ch} (${views} YouTube views). Embedded from the official creator channel.`;
const L = (title, id, ch, views, preview = false, type = 'youtube') => ({
  title, type, source: id, isFreePreview: preview, summary: credit(ch, views),
  transcript: `[00:00] Welcome to ${title} by ${ch}.\n[02:15] Core fundamentals, mental models, and live coding walkthrough.\n[08:40] Common pitfalls, debugging patterns, and production tips.\n[15:10] Summary & next steps toward your capstone project.`,
  lessonQuiz: [
    { prompt: `What is the primary goal covered in "${title}"?`, options: ['Mastering core syntax & real-world patterns', 'Skipping fundamentals', 'Only memorizing theory', 'None of the above'], correctIndex: 0, explanation: 'Every lesson focuses on practical mastery and clean mental models.' },
    { prompt: 'Which practice improves long-term retention most during video lessons?', options: ['Building along & taking timestamped notes', 'Passive watching at 3x speed', 'Skipping the capstone project', 'Ignoring error messages'], correctIndex: 0, explanation: 'Active coding + timestamped notes reinforces muscle memory.' },
  ],
});
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const instructors = [
  { name: 'Gutta Tharun', email: 'tharun.instructor@learnsphere.demo', headline: 'Java, Advance Java, DSA & Full-Stack Instructor', specialty: 'Java, Advance Java, SQL & Data Structures', experienceYears: 5, bio: 'Lead instructor for Data Structures & Algorithms, Core & Advance Java, SQL, Python, and Full-Stack Web Development.' },
];

const leaderboardLearners = [
  { name: 'Dr. Arjun Rao', email: 'arjun.leader@learnsphere.demo', headline: 'Distributed Systems Fellow', xp: 1240, streakBonusDays: 6 },
  { name: 'Elena Lindqvist', email: 'elena.leader@learnsphere.demo', headline: 'Staff Frontend Architect', xp: 980, streakBonusDays: 4 },
  { name: 'Maya Patel', email: 'maya.leader@learnsphere.demo', headline: 'ML & Backend Learner', xp: 410, streakBonusDays: 4 },
];

const catalog = [
  {
    i: 3, title: 'Core Java (Gutta Tharun > Arvind Kumar)', language: 'Java', spokenLanguage: 'English',
    creatorChannel: 'Gutta Tharun > Arvind Kumar', youtubeViews: '15 Recordings • 18 Examples', bestseller: true, ratingAvg: 4.9, ratingCount: 1420,
    category: 'Backend', level: 'beginner', price: 0, originalPrice: 1999, thumbnailUrl: '/posters/core-java-arvind-poster.svg',
    tagline: 'Core Java classroom recordings and 18 Java example apps archived under Gutta Tharun > Arvind Kumar.',
    description: '15 recorded Core Java training sessions by Arvind Kumar with 18 classroom Java example folders archived in LearnSphere.',
    outcomes: ['Master Core Java syntax & OOP', 'Practice 18 classroom Java apps', 'Complete the 25Q Exam + Capstone'],
    requirements: ['JDK 17+'],
    project: { title: 'Core Java Classroom App Suite', brief: 'Build and submit a clean OOP Java application.', deliverables: ['Java source files', 'GitHub repo link'] },
    modules: [{
      title: 'Core Java — Gutta Tharun > Arvind Kumar',
      lessons: arvindData.recCoreJava.map((r, idx) => ({
        ...L(`Lesson ${idx + 1}: ${r.title.replace(/^Core Java Training Session \| CDG-HYD-JFS-059 \| /, '')}`, r.id, 'Gutta Tharun > Arvind Kumar', 'Archived Class', idx < 2, 'gdrive'),
        attachments: arvindData.exCoreJava[idx]
          ? [{ title: `Classroom Example: ${arvindData.exCoreJava[idx].title}`, url: `https://drive.google.com/drive/folders/${arvindData.exCoreJava[idx].id}`, fileType: 'java' }]
          : [],
      })),
    }],
  },
  {
    i: 3, title: 'SQL Mastery (Gutta Tharun > Arvind Kumar)', language: 'SQL', spokenLanguage: 'English',
    creatorChannel: 'Gutta Tharun > Arvind Kumar', youtubeViews: '13 Recordings • 8 Notes • 8 SQL Files', bestseller: true, ratingAvg: 4.9, ratingCount: 1680,
    category: 'Databases', level: 'beginner', price: 0, originalPrice: 1999, thumbnailUrl: '/posters/sql-arvind-poster.svg',
    tagline: 'SQL recordings, locally cached class notes, and .sql scripts archived under Gutta Tharun > Arvind Kumar.',
    description: '13 SQL training recordings by Arvind Kumar paired with 8 locally archived classroom notes and 8 .sql code files saved directly in LearnSphere.',
    outcomes: ['Master SQL commands, types, constraints & joins', 'Access locally cached notes & .sql files anytime', 'Complete the 25Q SQL Exam'],
    requirements: ['None'],
    project: { title: 'Relational SQL Schema & Queries', brief: 'Design a normalized database and write 10 analytical queries.', deliverables: ['.sql schema & queries', 'GitHub repo link'] },
    modules: [{
      title: 'SQL — Gutta Tharun > Arvind Kumar',
      lessons: arvindData.recSQL.map((r, idx) => {
        const note = arvindData.notesSQL[idx];
        const ex = arvindData.exSQL[idx];
        const attachments = [];
        if (note) attachments.push({ title: `Note: ${note.title}`, url: note.localUrl, fileType: 'txt' });
        if (ex) attachments.push({ title: `SQL Code: ${ex.title}`, url: ex.localUrl, fileType: 'sql' });
        const base = L(`Lesson ${idx + 1}: ${r.title.replace(/^SQL Training Session \| CDG-HYD-JFS-059 \| /, '')}`, r.id, 'Gutta Tharun > Arvind Kumar', 'Archived Class', idx < 2, 'gdrive');
        if (note?.preview || ex?.preview) {
          base.transcript = `${note?.preview ? `=== CLASSROOM NOTE (${note.title}) ===\n${note.preview}\n\n` : ''}${ex?.preview ? `=== CLASSROOM SQL CODE (${ex.title}) ===\n${ex.preview}` : ''}`;
        }
        return { ...base, attachments };
      }),
    }],
  },
  {
    i: 3, title: 'Advance Java (Gutta Tharun > Arvind Kumar)', language: 'Java', spokenLanguage: 'English',
    creatorChannel: 'Gutta Tharun > Arvind Kumar', youtubeViews: 'Archived Cohort', bestseller: false, ratingAvg: 4.9, ratingCount: 940,
    category: 'Backend', level: 'intermediate', price: 0, originalPrice: 2499, thumbnailUrl: '/posters/advance-java-arvind-poster.svg',
    tagline: 'Advanced Java session archived under Gutta Tharun > Arvind Kumar.',
    description: 'Advanced Java training session by Arvind Kumar archived under Gutta Tharun > Arvind Kumar.',
    outcomes: ['Review Advanced Java enterprise session', 'Complete the 25Q Exam + Capstone'],
    requirements: ['Core Java'],
    project: { title: 'Advance Java Enterprise Module', brief: 'Build a JDBC + Servlet backend module.', deliverables: ['Java source files'] },
    modules: [{
      title: 'Advance Java — Gutta Tharun > Arvind Kumar',
      lessons: arvindData.recAdvJava.map((r, idx) =>
        L(`Lesson ${idx + 1}: ${r.title.replace(/^Advanced Java Training Session \| CDG-HYD-JFS-059 \| /, '')}`, r.id, 'Gutta Tharun > Arvind Kumar', 'Archived Class', true, 'gdrive')
      ),
    }],
  },
  {
    i: 3, title: 'Data Structures & Algorithms', language: 'Java', spokenLanguage: 'English',
    creatorChannel: 'Gutta Tharun', youtubeViews: '27-Day Cohort', bestseller: true, ratingAvg: 4.9, ratingCount: 3120,
    category: 'Algorithms', level: 'intermediate', price: 0, originalPrice: 2999, thumbnailUrl: '/posters/dsa-poster.svg',
    tagline: 'Complete 27-day Data Structures & Algorithms cohort (Arrays, Recursion, Trees, Graphs & DP).',
    description: 'Master Data Structures & Algorithms across 27 structured daily sessions (Lesson 1 to Lesson 27) with complexity analysis, problem-solving patterns, a 25-question proctored exam, and capstone implementation.',
    outcomes: ['Analyze time & space complexity', 'Solve Arrays, Linked Lists, Stacks, Queues, Trees & Graphs', 'Ship a DSA problem-solver capstone + 25Q exam'],
    requirements: ['Core Java or Python fundamentals'],
    project: {
      title: 'DSA Algorithm Benchmark Suite',
      brief: 'Implement and benchmark searching, sorting, tree traversal, and shortest-path algorithms with unit tests.',
      deliverables: ['Clean Java/Python implementations', 'Big-O complexity notes', 'GitHub repo link'],
    },
    modules: [{
      title: 'Data Structures & Algorithms — 27-Day Track',
      lessons: [
        '1_s8dQG2k1A8LwhQ1xCX1vKbfAXeHKahE',
        '1ESe2QkXnvql1IIR2aRw5RJ79IBu12JoI',
        '1ESe2QkXnvql1IIR2aRw5RJ79IBu12JoI',
        '1-VzyRl4YNU686N9m8u-IIJYROcd_6BdO',
        '1hRqS50C7iAFr35ByGcBOKMJHTfKrEXqJ',
        '1Ef5qlENnpxpSCAdxcScUOuFcH9SlGfCM',
        '1m-MspIiA-D8egjtb8LCQOdo_gEsaJyhy',
        '1s-Rs0jYJn8hZfwfH8pSTLrqcGgGarTfN',
        '1NnXeL--pxwuDBS3Ad7GiUKK8FlvU5Mjb',
        '1Nww-413jvfsMeqoJsVA2V7LDUMFDL4Ew',
        '1DNC5fody0ZOtkCW9lZaZB-pGUE7uMZwx',
        '1mXgagMW_OFl7L1OzlZ2I34kWLj2OhUkJ',
        '1G32AznFTDqfoQDbsRutAFet8Bv33V7uU',
        '1sXJA4R44lABB9OmLYK1SasmVJxfaV5hS',
        '1YFCv0rUyge7o0umkcaVctMiDLpV4R1HR',
        '1pm_j0cC766EbBjXuK62MQLKdul4uT2Hj',
        '1mxrhiZdeHklLH-9yy_7YbXTh7khTpeFm',
        '1rGAxK_akXSWGJ6paMBKCDFL_4-nYxZDx',
        '1oLK9Dt1Fk7OXrg7Nn_5eksVpYE7QHt8b',
        '1nOQ7r2hrMslLkT3nfz6yGPY4yVGWIced',
        '1fdfTETfIcCd6zP6U0893yJfO96vM3j_0',
        '1nVzbaxmtIIqMN_ghvkUqly2SFyEJtxgl',
        '1NEr6-k-gILgfj-9yxnBE9anz9zsvD3f7',
        '1TYYbprEk_fDt0hdI2QpKCL9lcwzz-24o',
        '1WR2pd2R93_RDp7jr3NJmuLTaqyCsktdB',
        '1ViZ8q_Vox-7M_Vy8ArdtwMFzMX9vIUq5',
        '191yMGhIewbDiGhp31aP2Sysnv8dB0HKb',
      ].map((driveId, idx) => ({
        ...L(`Lesson ${idx + 1}: DSA — Day ${idx + 1}`, driveId, 'Gutta Tharun', '27-Day Cohort', idx < 2, 'gdrive'),
        transcript: `[Archived Day ${idx + 1} Notes — Data Structures & Algorithms]\n• Topic Focus: Day ${idx + 1} problem-solving patterns, Big-O complexity, and dry-run walkthrough.\n• Practice Tip: Implement Day ${idx + 1} in LearnSphere Code Studio or Daily Challenges to earn XP.\n• Original Drive ID: ${driveId}`,
      })),
    }],
  },
  {
    i: 3, title: 'Advance Java', language: 'Java', spokenLanguage: 'English',
    creatorChannel: 'Gutta Tharun', youtubeViews: '21-Day Cohort', bestseller: true, ratingAvg: 4.9, ratingCount: 2450,
    category: 'Backend', level: 'intermediate', price: 0, originalPrice: 2499, thumbnailUrl: '/posters/advance-java-arvind-poster.svg',
    tagline: 'Complete 21-day Advance Java (JDBC, Servlets, JSP, Hibernate & Spring) cohort.',
    description: 'Master Advance Java across 21 structured daily sessions (Lesson 1 to Lesson 21) covering JDBC, Servlets, JSP, MVC architecture, Hibernate ORM, and enterprise backend patterns.',
    outcomes: ['Build database-driven JDBC & Servlet apps', 'Implement JSP & MVC web architectures', 'Ship an enterprise Java capstone + 25Q exam'],
    requirements: ['Core Java & OOP fundamentals'],
    project: {
      title: 'Advance Java Student & Course Portal',
      brief: 'Build a JDBC + Servlet/JSP MVC web application with CRUD operations, session auth, and SQL persistence.',
      deliverables: ['DAO & Service layer classes', 'Servlet controller endpoints', 'GitHub repo link'],
    },
    modules: [{
      title: 'Advance Java — 21-Day Track',
      lessons: [
        '1Fzd5g6jLKDg9c-MWPuofPJqn4h-lyNZ7',
        '1m79FT91xKG6SY86aEYzkN9Iez1WB6GFG',
        '18Fu5ktZ5KcAZud7XVz50pvZT70CaOEIa',
        '1djDDp3d5VBJMDpYzZAsVAAHB2ShE1hx6',
        '1q_UkYG9cYoLB8VtgEk0QmGj5xZNN6E6d',
        '149bSlL6sUSnafwU6nak-V-0a7ggKIJNk',
        '1Ofu2FezdwNaj90beclJCqC16zgsCzCh3',
        '1tqf0NSD1X7-EVzsy322ABh4HB4QRtw3v',
        '1RYoxQptcj2OFagr9xet1oBQ-JHd2j-nv',
        '1x0IV3CSsMnw3DnQPjJW9r4A2QKTvTpeB',
        '1lH_Y57O-Nr2pDFxoGZH6e8o-hx8EzTSK',
        '1tNif2WLd5G0mvkIJoowNLd3rmLBvw7x8',
        '1STroEYxuEKxnBbgGySEetkx-0RsKciKJ',
        '1HCM0w3UcEQByRHkz--MdXgdYlnPrqKUE',
        '1dg-G3o-43Lj6H2K_jtJvGLKTvXzXr6Ma',
        '1CeIf4WmQ3Y4AHlA0okkIKQWlfhtgjxXi',
        '1DS4F4LshCTNo0Tupe7UMIYjcNLLLqjIR',
        '1aTH4cRCrnXJk43M_B-4EIW7osVXO2KHS',
        '1nRZVu5JcEaKHaRt4SNcHhoaWJvXeylaH',
        '18wpyH6WAorLk7zmmC7A_MpB20gikigU1',
        '18wpyH6WAorLk7zmmC7A_MpB20gikigU1',
      ].map((driveId, idx) => ({
        ...L(`Lesson ${idx + 1}: Advance Java — Day ${idx + 1}`, driveId, 'Gutta Tharun', '21-Day Cohort', idx < 2, 'gdrive'),
        transcript: `[Archived Day ${idx + 1} Notes — Advance Java]\n• Topic Focus: Day ${idx + 1} enterprise Java session (JDBC / Servlets / JSP / Hibernate / Spring).\n• Practice Tip: Test your Java 21 backend logic in LearnSphere Java Lab.\n• Original Drive ID: ${driveId}`,
      })),
    }],
  },
  {
    i: 3, title: 'Java Programming (Gutta Tharun)', language: 'Java', spokenLanguage: 'English',
    creatorChannel: 'Gutta Tharun', youtubeViews: '16-Day Cohort', bestseller: true, ratingAvg: 4.9, ratingCount: 1980,
    category: 'Backend', level: 'beginner', price: 0, originalPrice: 1999, thumbnailUrl: '/posters/core-java-arvind-poster.svg',
    tagline: '16-day Core Java, OOP, Collections, and Problem-Solving track by Gutta Tharun.',
    description: 'Learn Core Java step-by-step across 16 daily sessions by instructor Gutta Tharun, covering fundamentals, OOP, exception handling, collections, and project readiness.',
    outcomes: ['Master Core Java & OOP', 'Work fluently with Collections & Streams', 'Complete the 25Q Exam + Capstone'],
    requirements: ['JDK 17+'],
    project: {
      title: 'Java Console Inventory & Billing System',
      brief: 'Create an OOP Java console application with Collections, file export, and exception handling.',
      deliverables: ['Modular Java classes', 'Exception validation', 'GitHub repo link'],
    },
    modules: [{
      title: 'Java Programming — 16-Day Track',
      lessons: [
        '1_s8dQG2k1A8LwhQ1xCX1vKbfAXeHKahE',
        '1ESe2QkXnvql1IIR2aRw5RJ79IBu12JoI',
        '1ESe2QkXnvql1IIR2aRw5RJ79IBu12JoI',
        '1-VzyRl4YNU686N9m8u-IIJYROcd_6BdO',
        '1hRqS50C7iAFr35ByGcBOKMJHTfKrEXqJ',
        '1Ef5qlENnpxpSCAdxcScUOuFcH9SlGfCM',
        '1m-MspIiA-D8egjtb8LCQOdo_gEsaJyhy',
        '1s-Rs0jYJn8hZfwfH8pSTLrqcGgGarTfN',
        '1NnXeL--pxwuDBS3Ad7GiUKK8FlvU5Mjb',
        '1Nww-413jvfsMeqoJsVA2V7LDUMFDL4Ew',
        '1DNC5fody0ZOtkCW9lZaZB-pGUE7uMZwx',
        '1mXgagMW_OFl7L1OzlZ2I34kWLj2OhUkJ',
        '1G32AznFTDqfoQDbsRutAFet8Bv33V7uU',
        '1sXJA4R44lABB9OmLYK1SasmVJxfaV5hS',
        '1YFCv0rUyge7o0umkcaVctMiDLpV4R1HR',
        '1pm_j0cC766EbBjXuK62MQLKdul4uT2Hj',
      ].map((driveId, idx) => ({
        ...L(`Lesson ${idx + 1}: Java — Day ${idx + 1}`, driveId, 'Gutta Tharun', '16-Day Cohort', idx < 2, 'gdrive'),
        transcript: `[Archived Day ${idx + 1} Notes — Java Programming]\n• Topic Focus: Day ${idx + 1} Core Java fundamentals, OOP, and Collections practice.\n• Practice Tip: Run Java 21 examples directly in LearnSphere Java Lab.\n• Original Drive ID: ${driveId}`,
      })),
    }],
  },
];

export async function seedDatabase(options = {}) {
  const { reset = false, disconnect = false } = options;
  await Course.syncIndexes();
  if (reset || await Course.countDocuments() === 0) {
    if (reset) {
      await Course.deleteMany({});
      await Discussion.deleteMany({});
      await LiveSession.deleteMany({});
      await Inquiry.deleteMany({});
      await User.deleteMany({ email: /@learnsphere\.demo$/ });
    }

    const users = [];
    for (const ins of instructors) {
      users.push(await User.findOne({ email: ins.email }) || await User.create({ ...ins, password: env.demoPassword, role: 'instructor', status: 'active', onboarded: true, showOnLeaderboard: false }));
    }
    if (!await User.exists({ email: 'pending.tutor@learnsphere.demo' })) {
      await User.create({
        name: 'Sneha Reddy', email: 'pending.tutor@learnsphere.demo', password: env.demoPassword,
        role: 'instructor', status: 'pending', specialty: 'Cloud & Kubernetes', experienceYears: 6,
        headline: 'Cloud Native & DevOps Mentor', bio: 'AWS Certified Solutions Architect applying to teach Telugu & English DevOps tracks.',
        onboarded: true, showOnLeaderboard: false,
      });
    }
    for (const peer of leaderboardLearners) {
      if (!await User.exists({ email: peer.email })) {
        await User.create({ ...peer, password: env.demoPassword, role: 'student', onboarded: true, showOnLeaderboard: false });
      }
    }
    if (!await User.exists({ email: 'admin@learnsphere.demo' })) await User.create({ name: 'LearnSphere Admin', email: 'admin@learnsphere.demo', password: env.demoPassword, role: 'admin', onboarded: true, showOnLeaderboard: false });
    let demoStudent = await User.findOne({ email: 'student@learnsphere.demo' });
    if (!demoStudent) {
      demoStudent = await User.create({ name: 'Demo Student', email: 'student@learnsphere.demo', password: env.demoPassword, role: 'student', onboarded: true, showOnLeaderboard: false, interests: ['Backend', 'Web Development'], goal: 'Get a developer job' });
      await Notification.create({ user: demoStudent._id, type: 'welcome', title: 'Welcome to LearnSphere', body: 'Explore curated cohorts, pass 25Q monitored exams, and complete capstone projects.' });
    }

    let firstCourse = null;
    const seededCourses = [];
    for (const c of catalog) {
      const s = slug(c.title);
      const { i, thumb, thumbnailUrl, ...rest } = c;
      const quiz = {
        title: `${c.language} 25-Question Proctored Assessment`,
        passingPercent: 70,
        durationMin: 30,
        questions: getQuizBank(c.language),
      };
      const created = await new Course({
        ...rest, slug: s, thumbnail: thumbnailUrl || yt(thumb), instructor: (users[i] || users[0])._id, status: 'published', quiz,
      }).save();
      if (!firstCourse) firstCourse = created;
      seededCourses.push(created);
    }

    // Seed sample enrollments, resume progress, and 7-day activity for Demo Student
    if (demoStudent && seededCourses.length >= 2 && await Enrollment.countDocuments({ user: demoStudent._id }) === 0) {
      await User.updateOne({ _id: demoStudent._id }, { $set: { xp: 340, streakDays: 5 } });
      const c1 = seededCourses[0];
      const c2 = seededCourses[1];
      const l1 = c1.modules?.[0]?.lessons?.[0];
      const l2 = c2.modules?.[0]?.lessons?.[0];
      await Enrollment.create([
        { user: demoStudent._id, course: c1._id, lastLessonId: l1?._id, completedLessons: l1 ? [l1._id] : [], progressPercent: 60 },
        { user: demoStudent._id, course: c2._id, lastLessonId: l2?._id, completedLessons: [], progressPercent: 25 },
      ]);
      if (l1) {
        await LessonProgress.create({
          user: demoStudent._id, course: c1._id, lesson: l1._id, positionSec: 420, durationSec: 1200,
          watchedIntervals: [{ start: 0, end: 420 }], completed: false, lastWatchedAt: new Date(),
        });
      }
      for (let d = 0; d < 7; d++) {
        const dt = new Date(Date.now() - d * 86400000);
        const key = dt.toISOString().slice(0, 10);
        await DailyLearningActivity.updateOne(
          { user: demoStudent._id, dateKey: key },
          { $setOnInsert: { activityCount: 2 + (d % 4), studySeconds: (25 + d * 8) * 60, lessonsCompleted: d % 2, challengesSolved: d === 0 ? 1 : 0 } },
          { upsert: true }
        );
      }
    }

    if (firstCourse && !await Certificate.exists({ code: 'LS-DEMO-2026' })) {
      const arjun = await User.findOne({ email: 'arjun.leader@learnsphere.demo' });
      if (arjun) {
        await Certificate.create({
          user: arjun._id, course: firstCourse._id, code: 'LS-DEMO-2026',
          recipientName: arjun.name, courseTitle: firstCourse.title, instructorName: 'Gutta Tharun', scorePercent: 96,
        });
      }
    }

    if (firstCourse && await Discussion.countDocuments() === 0) {
      await Discussion.create([
        {
          course: firstCourse._id,
          author: demoStudent._id,
          title: 'How should I structure the CSV parser for the Python Capstone?',
          body: 'Should we use Python’s built-in csv.DictReader or pandas for the CLI Expense Engine? Looking for clean error handling tips.',
          tags: ['Python', 'Capstone', 'Telugu'],
          upvotes: [users[0]._id],
          replies: [{ author: users[0]._id, body: 'Use standard library csv.DictReader so there are zero external dependencies, and validate amounts with try/except ValueError.', isInstructorReply: true, upvotes: [demoStudent._id] }],
        },
        {
          author: demoStudent._id,
          title: 'Best study roadmap for switching from Frontend to Full-Stack?',
          body: 'I finished HTML/CSS & JS in Telugu. Should I jump into Node.js next or SQL first?',
          tags: ['Roadmap', 'Career'],
          upvotes: [users[0]._id],
          replies: [{ author: users[0]._id, body: 'Start with SQL fundamentals for 1 week so relational thinking clicks, then build Express + MongoDB/Postgres APIs.', isInstructorReply: true, upvotes: [] }],
        },
      ]);
    }

    if (firstCourse && await LiveSession.countDocuments() === 0) {
      await LiveSession.create([
        {
          title: 'Live Doubt Clearing: Python & Backend Architecture (Telugu + English)',
          topic: 'Backend Engineering',
          spokenLanguage: 'Telugu',
          instructor: users[0]._id,
          course: firstCourse._id,
          scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          durationMin: 60,
          roomCode: 'TT-PY2026',
          status: 'upcoming',
          attendeesCount: 84,
        },
        {
          title: 'Interactive Whiteboard: System Design & React Performance',
          topic: 'Frontend Architecture',
          spokenLanguage: 'English',
          instructor: users[0]._id,
          scheduledAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
          durationMin: 75,
          roomCode: 'TT-SYS99',
          status: 'upcoming',
          attendeesCount: 129,
        },
      ]);
    }

    if (await Inquiry.countDocuments() === 0) {
      await Inquiry.create({
        name: 'Rohan Verma',
        email: 'rohan.verma@example.com',
        subject: 'Team seats for 25 engineering interns',
        message: 'We would like Ultra access for our summer cohort with verified certificates.',
        status: 'open',
      });
    }

    await syncDriveFolders().catch(() => {});
    console.log(`[Seed] Successfully seeded ${catalog.length} courses (English + Telugu) and verified accounts.`);
  }

  if (disconnect) await mongoose.disconnect();
}

if (process.argv[1]?.endsWith('seed.js')) {
  try {
    await mongoose.connect(env.mongoUri);
    await seedDatabase({ reset: process.argv.includes('--reset'), disconnect: true });
  } catch (e) {
    console.error('Seed error:', e.message);
    process.exit(1);
  }
}
