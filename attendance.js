const express = require('express');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Employee: Check In
router.post('/checkin', auth, async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  try {
    let attendance = await Attendance.findOne({ userId: req.user.id, date: today });
    if (!attendance) {
      attendance = new Attendance({ userId: req.user.id, date: today, checkInTime: new Date(), status: 'present' });
    } else {
      attendance.checkInTime = new Date();
      attendance.status = 'present';
    }
    await attendance.save();
    res.json(attendance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Employee: Check Out
router.post('/checkout', auth, async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  try {
    const attendance = await Attendance.findOne({ userId: req.user.id, date: today });
    if (!attendance || !attendance.checkInTime) {
      return res.status(400).json({ message: 'Not checked in' });
    }
    attendance.checkOutTime = new Date();
    const diff = (attendance.checkOutTime - attendance.checkInTime) / (1000 * 60 * 60);
    attendance.totalHours = Math.round(diff * 100) / 100;
    await attendance.save();
    res.json(attendance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Employee: My History
router.get('/my-history', auth, async (req, res) => {
  try {
    const attendances = await Attendance.find({ userId: req.user.id }).sort({ date: -1 });
    res.json(attendances);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Employee: My Summary (current month)
router.get('/my-summary', auth, async (req, res) => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  try {
    const attendances = await Attendance.find({
      userId: req.user.id,
      date: { $gte: start, $lte: end }
    });
    const summary = {
      present: attendances.filter(a => a.status === 'present').length,
      absent: attendances.filter(a => a.status === 'absent').length,
      late: attendances.filter(a => a.status === 'late').length,
      totalHours: attendances.reduce((sum, a) => sum + (a.totalHours || 0), 0)
    };
    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Employee: Today Status
router.get('/today', auth, async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  try {
    const attendance = await Attendance.findOne({ userId: req.user.id, date: today });
    res.json(attendance || { status: 'not checked in' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Manager: All Employees Attendance
router.get('/all', auth, async (req, res) => {
  if (req.user.role !== 'manager') return res.status(403).json({ message: 'Access denied' });
  try {
    const attendances = await Attendance.find().populate('userId', 'name employeeId department').sort({ date: -1 });
    res.json(attendances);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Manager: Specific Employee
router.get('/employee/:id', auth, async (req, res) => {
  if (req.user.role !== 'manager') return res.status(403).json({ message: 'Access denied' });
  try {
    const attendances = await Attendance.find({ userId: req.params.id }).sort({ date: -1 });
    res.json(attendances);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Manager: Team Summary
router.get('/summary', auth, async (req, res) => {
  if (req.user.role !== 'manager') return res.status(403).json({ message: 'Access denied' });
  try {
    const attendances = await Attendance.find();
    const summary = {
      totalEmployees: await User.countDocuments(),
      presentToday: attendances.filter(a => a.date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0] && a.status === 'present').length,
      absentToday: attendances.filter(a => a.date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0] && a.status === 'absent').length,
      lateToday: attendances.filter(a => a.date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0] && a.status === 'late').length
    };
    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Manager: Export (simple JSON for prototype)
router.get('/export', auth, async (req, res) => {
  if (req.user.role !== 'manager') return res.status(403).json({ message: 'Access denied' });
  try {
    const attendances = await Attendance.find().populate('userId', 'name employeeId department');
    res.json(attendances);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Manager: Today Status
router.get('/today-status', auth, async (req, res) => {
  if (req.user.role !== 'manager') return res.status(403).json({ message: 'Access denied' });
  const today = new Date().toISOString().split('T')[0];
  try {
    const attendances = await Attendance.find({ date: today }).populate('userId', 'name employeeId department');
    res.json(attendances);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;