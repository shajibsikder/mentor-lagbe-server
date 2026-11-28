const express = require('express');
const Application = require('../models/Application');
const Tuition = require('../models/Tuition');
const { verifyToken, verifyStudent, verifyTutor } = require('../middlewares/auth');

const router = express.Router();

// POST /api/applications - Student applies for a tuition
router.post('/', verifyToken, verifyStudent, async (req, res) => {
  try {
    const { tuitionId, studentPhone, preferredSchedule, studentNote } = req.body;

    if (!tuitionId || !studentPhone || !preferredSchedule) {
      return res.status(400).json({ message: 'Phone and preferred schedule are required' });
    }

    const tuition = await Tuition.findById(tuitionId);
    if (!tuition || tuition.approvalStatus !== 'approved' || !tuition.isActive) {
      return res.status(404).json({ message: 'Tuition is not available for applications' });
    }

    const duplicate = await Application.findOne({
      tuitionId,
      studentEmail: req.user.email,
    });
    if (duplicate) {
      return res.status(409).json({ message: 'You have already applied to this tuition' });
    }

    const application = await Application.create({
      tuitionId: tuition._id,
      tuitionTitle: tuition.title,
      subject: tuition.subject,
      monthlyFee: tuition.monthlyFee,
      tutorEmail: tuition.tutorEmail,
      studentName: req.user.name,
      studentEmail: req.user.email,
      studentPhone,
      preferredSchedule,
      studentNote: studentNote || '',
      status: 'pending',
    });

    res.status(201).json({ application, message: 'Application submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to submit application' });
  }
});

// GET /api/applications/my - Student's applications
router.get('/my', verifyToken, verifyStudent, async (req, res) => {
  try {
    const applications = await Application.find({ studentEmail: req.user.email }).sort({ appliedAt: -1 });
    res.json({ applications });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch applications' });
  }
});

// DELETE /api/applications/:id - Student cancels pending application
router.delete('/:id', verifyToken, verifyStudent, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    if (application.studentEmail !== req.user.email) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (application.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending applications can be cancelled' });
    }

    await Application.findByIdAndDelete(req.params.id);
    res.json({ message: 'Application cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to cancel application' });
  }
});

// GET /api/applications/tutor - Tutor views incoming applications
router.get('/tutor', verifyToken, verifyTutor, async (req, res) => {
  try {
    const applications = await Application.find({ tutorEmail: req.user.email }).sort({ appliedAt: -1 });
    res.json({ applications });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch applicants' });
  }
});

// PATCH /api/applications/:id/status - Tutor accepts or rejects application
router.patch('/:id/status', verifyToken, verifyTutor, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be accepted or rejected' });
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    if (application.tutorEmail !== req.user.email) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    application.status = status;
    await application.save();
    res.json({ application, message: `Application ${status}` });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update application status' });
  }
});

module.exports = router;
