const express = require('express');
const Tuition = require('../models/Tuition');
const User = require('../models/User');
const Application = require('../models/Application');
const { verifyToken, verifyTutor, verifyStudent } = require('../middlewares/auth');

const router = express.Router();

// GET /api/tuitions/featured - 8 latest approved & active tuitions (2 rows of 4)
router.get('/featured', async (req, res) => {
  try {
    const tuitions = await Tuition.find({ approvalStatus: 'approved', isActive: true })
      .sort({ createdAt: -1 })
      .limit(8);
    res.json({ tuitions });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch featured tuitions' });
  }
});

// GET /api/tuitions/home-summary - Live DB categories, platform stats & student reviews
router.get('/home-summary', async (req, res) => {
  try {
    const [studentsCount, tutorsCount, coursesCount, subjectCounts, rawReviews] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'tutor' }),
      Tuition.countDocuments({ approvalStatus: 'approved', isActive: true }),
      Tuition.aggregate([
        { $match: { approvalStatus: 'approved', isActive: true } },
        { $group: { _id: '$subject', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
      ]),
      Tuition.aggregate([
        { $match: { approvalStatus: 'approved', isActive: true, 'reviews.0': { $exists: true } } },
        { $unwind: '$reviews' },
        { $sort: { 'reviews.createdAt': -1 } },
        { $limit: 12 },
        {
          $project: {
            _id: '$reviews._id',
            tuitionTitle: '$title',
            subject: '$subject',
            studentName: '$reviews.studentName',
            studentEmail: '$reviews.studentEmail',
            rating: '$reviews.rating',
            comment: '$reviews.comment',
          },
        },
      ]),
    ]);

    const reviewerEmails = [...new Set(rawReviews.map((r) => r.studentEmail).filter(Boolean))];
    const reviewers = await User.find({ email: { $in: reviewerEmails } }).select('email image');
    const avatarMap = new Map(reviewers.map((u) => [u.email, u.image]));

    const testimonials = rawReviews.map((r) => ({
      id: String(r._id),
      name: r.studentName,
      role: `${r.subject} Student`,
      quote: r.comment,
      rating: r.rating || 5,
      avatar: avatarMap.get(r.studentEmail) || '',
    }));

    const categories = subjectCounts.map((s) => ({
      name: s._id,
      count: s.count,
    }));

    res.json({
      categories,
      stats: {
        students: studentsCount,
        tutors: tutorsCount,
        courses: coursesCount,
      },
      testimonials,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch home summary' });
  }
});

// GET /api/tuitions - Server-side search, filter & pagination
router.get('/', async (req, res) => {
  try {
    const { search = '', subject = '', classLevel = '', mode = '', page = 1, limit = 9 } = req.query;
    const query = { approvalStatus: 'approved', isActive: true };

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { subject: regex }];
    }
    if (subject && subject !== 'all') {
      query.subject = new RegExp(`^${subject.trim()}$`, 'i');
    }
    if (classLevel && classLevel !== 'all') {
      query.classLevel = new RegExp(`^${classLevel.trim()}$`, 'i');
    }
    if (mode && mode !== 'all') {
      query.mode = mode;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [tuitions, total] = await Promise.all([
      Tuition.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Tuition.countDocuments(query),
    ]);

    res.json({
      tuitions,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch tuitions' });
  }
});

// GET /api/tuitions/tutor/my - Tutor's own tuitions
router.get('/tutor/my', verifyToken, verifyTutor, async (req, res) => {
  try {
    const tuitions = await Tuition.find({ tutorEmail: req.user.email }).sort({ createdAt: -1 });
    res.json({ tuitions });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch your tuitions' });
  }
});

// GET /api/tuitions/:id - Single tuition details
router.get('/:id', async (req, res) => {
  try {
    const tuition = await Tuition.findById(req.params.id);
    if (!tuition) {
      return res.status(404).json({ message: 'Tuition not found' });
    }
    const tutor = await User.findOne({ email: tuition.tutorEmail }).select('name email image bio plan phone');
    res.json({ tuition, tutor });
  } catch (error) {
    res.status(404).json({ message: 'Tuition not found' });
  }
});

// POST /api/tuitions - Tutor creates a tuition post
router.post('/', verifyToken, verifyTutor, async (req, res) => {
  try {
    if (req.user.plan === 'free') {
      const count = await Tuition.countDocuments({ tutorEmail: req.user.email });
      if (count >= 2) {
        return res.status(403).json({
          message: 'Free plan tutors can post up to 2 tuitions. Upgrade to Pro for unlimited posts.',
        });
      }
    }

    const { title, subject, classLevel, mode, location, monthlyFee, daysPerWeek, bannerImage, description } =
      req.body;

    if (!title || !subject || !classLevel || !mode || !location || !monthlyFee || !daysPerWeek || !description) {
      return res.status(400).json({ message: 'Please fill in all required tuition fields' });
    }

    const tuition = await Tuition.create({
      title,
      subject,
      classLevel,
      mode,
      location,
      monthlyFee: Number(monthlyFee),
      daysPerWeek: Number(daysPerWeek),
      bannerImage: bannerImage || undefined,
      description,
      tutorName: req.user.name,
      tutorEmail: req.user.email,
      approvalStatus: 'pending',
      isActive: true,
    });

    res.status(201).json({ tuition, message: 'Tuition posted and awaiting admin approval' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create tuition' });
  }
});

// PATCH /api/tuitions/:id - Tutor edits own tuition or toggles active status
router.patch('/:id', verifyToken, verifyTutor, async (req, res) => {
  try {
    const tuition = await Tuition.findById(req.params.id);
    if (!tuition) {
      return res.status(404).json({ message: 'Tuition not found' });
    }
    if (tuition.tutorEmail !== req.user.email) {
      return res.status(403).json({ message: 'You can only update your own tuitions' });
    }

    const allowedFields = [
      'title',
      'subject',
      'classLevel',
      'mode',
      'location',
      'monthlyFee',
      'daysPerWeek',
      'bannerImage',
      'description',
      'isActive',
    ];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        tuition[field] = req.body[field];
      }
    }

    await tuition.save();
    res.json({ tuition, message: 'Tuition updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update tuition' });
  }
});

// DELETE /api/tuitions/:id - Tutor deletes own tuition
router.delete('/:id', verifyToken, verifyTutor, async (req, res) => {
  try {
    const tuition = await Tuition.findById(req.params.id);
    if (!tuition) {
      return res.status(404).json({ message: 'Tuition not found' });
    }
    if (tuition.tutorEmail !== req.user.email) {
      return res.status(403).json({ message: 'You can only delete your own tuitions' });
    }

    await Tuition.findByIdAndDelete(req.params.id);
    res.json({ message: 'Tuition deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete tuition' });
  }
});

// POST /api/tuitions/:id/bookmark - Student toggles bookmark
router.post('/:id/bookmark', verifyToken, verifyStudent, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const tuitionId = req.params.id;
    const exists = user.savedTuitions.some((id) => id.toString() === tuitionId);

    if (exists) {
      user.savedTuitions = user.savedTuitions.filter((id) => id.toString() !== tuitionId);
      await user.save();
      return res.json({ saved: false, savedTuitions: user.savedTuitions, message: 'Removed from saved tuitions' });
    }

    if (user.plan === 'free' && user.savedTuitions.length >= 5) {
      return res.status(403).json({
        message: 'Free plan students can bookmark up to 5 tuitions. Upgrade to Pro for unlimited bookmarks.',
      });
    }

    user.savedTuitions.push(tuitionId);
    await user.save();
    res.json({ saved: true, savedTuitions: user.savedTuitions, message: 'Tuition saved to bookmarks' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update bookmark' });
  }
});

// POST /api/tuitions/:id/review - Accepted student submits a 1-5 star review
router.post('/:id/review', verifyToken, verifyStudent, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5 || !comment?.trim()) {
      return res.status(400).json({ message: 'Rating (1-5) and comment are required' });
    }

    const acceptedApp = await Application.findOne({
      tuitionId: req.params.id,
      studentEmail: req.user.email,
      status: 'accepted',
    });

    if (!acceptedApp) {
      return res.status(403).json({ message: 'Only accepted students can review this tuition' });
    }

    const tuition = await Tuition.findById(req.params.id);
    if (!tuition) {
      return res.status(404).json({ message: 'Tuition not found' });
    }

    const alreadyReviewed = tuition.reviews.some((r) => r.studentEmail === req.user.email);
    if (alreadyReviewed) {
      return res.status(409).json({ message: 'You have already reviewed this tuition' });
    }

    tuition.reviews.push({
      studentName: req.user.name,
      studentEmail: req.user.email,
      rating: Number(rating),
      comment: comment.trim(),
    });
    await tuition.save();

    res.status(201).json({ tuition, message: 'Review submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit review' });
  }
});

module.exports = router;
