const express = require('express');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Employee Dashboard
router.get('/employee', auth, async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  try {
    const todayAttendance = await Attendance.findOne({ userId: req.user.id, date: today });
    const monthlyAttendances = await Attendance.find({
      userId: req.user.id,
      date: { $gte: start }
    });
    const recent = await Attendance.find({ userId: req.user.id }).sort({ date: -1 }).limit(7);
    const summary = {
      present: monthlyAttendances.filter(a => a.status === 'present').length,
      absent: monthlyAttendances.filter(a => a.status === 'absent').length,
      late: monthlyAttendances.filter(a => a.status === 'late').length,
      totalHours: monthlyAttendances.reduce((sum, a) => sum + (a.totalHours || 0), 0)
    };
    res.json({
      todayStatus: todayAttendance ? todayAttendance.status : 'not checked in',
      monthlySummary: summary,
      recentAttendances: recent
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Manager Dashboard
router.get('/manager', auth, async (req, res) => {
  if (req.user.role !== 'manager') return res.status(403).json({ message: 'Access denied' });
  const today = new Date().toISOString().split('T')[0];
  try {
    const totalEmployees = await User.countDocuments();
    const todayAttendances = await Attendance.find({ date: today });
    const presentToday = todayAttendances.filter(a => a.status === 'present').length;
    const absentToday = todayAttendances.filter(a => a.status === 'absent').length;
    const lateToday = todayAttendances.filter(a => a.status === 'late').length;
    // Simple weekly trend: last 7 days count
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekly = await Attendance.find({ date: { $gte: weekAgo } });
    const weeklyTrend = weekly.reduce((acc, a) => {
      const d = a.date.toISOString().split('T')[0];
      acc[d] = (acc[d] || 0) + 1;
      return acc;
    }, {});
    // Department wise
    const deptWise = await User.aggregate([
      { $lookup: { from: 'attendances', localField: '_id', foreignField: 'userId', as: 'atts' } },
      { $unwind: { path: '$atts', preserveNullAndEmptyArrays: true } },
      { $match: { 'atts.date': new Date(today) } },
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]);
    res.json({
      totalEmployees,
      todayStats: { present: presentToday, absent: absentToday, late: lateToday },
      weeklyTrend,
      departmentWise: deptWise
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;