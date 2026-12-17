import { Router } from 'express';
import User from '../models/User.js';
import Course from '../models/Course.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  const { specialty = '', q = '' } = req.query;
  const filter = { role: 'instructor', status: 'active', name: { $regex: '^Gutta Tharun$', $options: 'i' } };
  if (specialty && specialty !== 'all') {
    filter.specialty = { $regex: specialty, $options: 'i' };
  }
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { headline: { $regex: q, $options: 'i' } },
      { specialty: { $regex: q, $options: 'i' } },
    ];
  }

  const tutors = await User.find(filter)
    .select('name avatar headline bio specialty experienceYears xp createdAt')
    .lean();

  const counts = await Course.aggregate([
    { $match: { status: 'published' } },
    {
      $group: {
        _id: '$instructor',
        courseCount: { $sum: 1 },
        totalStudents: { $sum: '$enrollmentCount' },
        avgRating: { $avg: '$ratingAvg' },
      },
    },
  ]);

  const countMap = new Map(counts.map((c) => [String(c._id), c]));
  const items = tutors.map((t) => {
    const stats = countMap.get(String(t._id)) || { courseCount: 0, totalStudents: 0, avgRating: 4.8 };
    return {
      ...t,
      id: t._id,
      courseCount: stats.courseCount,
      totalStudents: stats.totalStudents,
      avgRating: Number((stats.avgRating || 4.8).toFixed(1)),
    };
  });

  res.json({ success: true, tutors: items });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const tutor = await User.findOne({ _id: req.params.id, role: 'instructor', status: 'active', name: { $regex: '^Gutta Tharun$', $options: 'i' } })
    .select('name avatar headline bio specialty experienceYears xp createdAt')
    .lean();
  if (!tutor) throw new AppError(404, 'Instructor not found.');
  const courses = await Course.find({ instructor: tutor._id, status: 'published' })
    .select('title slug tagline thumbnail price originalPrice level category spokenLanguage creatorChannel ratingAvg ratingCount enrollmentCount lessonCount totalDurationSec')
    .sort('-enrollmentCount')
    .lean();

  res.json({ success: true, tutor: { ...tutor, id: tutor._id }, courses });
}));

export default router;
