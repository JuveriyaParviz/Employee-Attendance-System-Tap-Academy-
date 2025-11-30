const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Attendance = require('./models/Attendance');

require('dotenv').config();

mongoose.connect(process.env.MONGO_URI);

const seed = async () => {
  await User.deleteMany();
  await Attendance.deleteMany();

  const manager = new User({
    name: 'Manager One',
    email: 'manager@example.com',
    password: await bcrypt.hash('password', 10),
    role: 'manager',
    employeeId: 'MGR001',
    department: 'Management'
  });
  await manager.save();

  const emp1 = new User({
    name: 'Employee One',
    email: 'emp1@example.com',
    password: await bcrypt.hash('password', 10),
    role: 'employee',
    employeeId: 'EMP001',
    department: 'IT'
  });
  await emp1.save();

  const emp2 = new User({
    name: 'Employee Two',
    email: 'emp2@example.com',
    password: await bcrypt.hash('password', 10),
    role: 'employee',
    employeeId: 'EMP002',
    department: 'HR'
  });
  await emp2.save();

  console.log('Seeded');
  process.exit();
};

seed();