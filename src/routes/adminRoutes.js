const express = require('express');
const User = require('../models/User');
const Tuition = require('../models/Tuition');
const Payment = require('../models/Payment');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');

const router = express.Router();

router.use(verifyToken, verifyAdmin);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalTutors, pendingTuitions, approvedTuitions, payments] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'tutor' }),
      Tuition.countDocuments({ approvalStatus: 'pending' }),
      Tuition.countDocuments({ approvalStatus: 'approved' }),
      Payment.find({ paymentStatus: 'paid' }),
    ]);

    const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    res.json({ totalUsers, totalTutors, pendingTuitions, approvedTuitions, totalRevenue });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load admin stats' });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// PATCH /api/admin/users/:id/role
router.patch('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!['student', 'tutor', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user, message: `User role updated to ${role}` });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update role' });
  }
});

// GET /api/admin/tuitions
router.get('/tuitions', async (req, res) => {
  try {
    const tuitions = await Tuition.find().sort({ createdAt: -1 });
    res.json({ tuitions });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch tuitions' });
  }
});

// PATCH /api/admin/tuitions/:id/approval
router.patch('/tuitions/:id/approval', async (req, res) => {
  try {
    const { approvalStatus } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(approvalStatus)) {
      return res.status(400).json({ message: 'Invalid approval status' });
    }

    const tuition = await Tuition.findByIdAndUpdate(
      req.params.id,
      { approvalStatus },
      { new: true }
    );
    if (!tuition) {
      return res.status(404).json({ message: 'Tuition not found' });
    }
    res.json({ tuition, message: `Tuition ${approvalStatus}` });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update tuition approval' });
  }
});

// GET /api/admin/transactions
router.get('/transactions', async (req, res) => {
  try {
    const payments = await Payment.find().sort({ paidAt: -1 });
    res.json({ payments });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch transactions' });
  }
});

module.exports = router;
