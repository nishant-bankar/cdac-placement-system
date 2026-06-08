require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Company = require('./models/Company');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({});
  await Company.deleteMany({});

  // Create admin
  await User.create({
    prn: 'ADMIN001', name: 'Placement Admin', email: 'admin@cdac.in',
    password: 'Admin@1234', role: 'admin',
  });

  // Create 5 students
  const students = [
    { prn: '000000000001', name: 'Rahul Sharma', email: 'rahul@cdac.in', course: 'DAC', batch: '2024' },
    { prn: '000000000002', name: 'Priya Patel', email: 'priya@cdac.in', course: 'DAC', batch: '2024' },
    { prn: '000000000003', name: 'Amit Kumar', email: 'amit@cdac.in', course: 'DBDA', batch: '2024' },
    { prn: '000000000004', name: 'Sneha Joshi', email: 'sneha@cdac.in', course: 'DAC', batch: '2024' },
    { prn: '000000000005', name: 'Vikram Singh', email: 'vikram@cdac.in', course: 'DITISS', batch: '2024' },
  ];
  for (const s of students) await User.create({ ...s, password: 'Student@1234', role: 'student' });

  // Create 2 companies
  await Company.create({
    name: 'TCS', jobRole: 'Software Engineer', ctc: '3.5 LPA',
    location: 'Pune', technologies: ['Java', 'Spring Boot'],
    bond: '2 years', eligibility: 'DAC/DBDA',
    rounds: [
      { roundNumber: 1, roundName: 'Aptitude' },
      { roundNumber: 2, roundName: 'Technical' },
      { roundNumber: 3, roundName: 'HR' },
    ],
  });
  await Company.create({
    name: 'Infosys', jobRole: 'Systems Engineer', ctc: '4.0 LPA',
    location: 'Bangalore', technologies: ['Python', 'Django'],
    bond: 'None', eligibility: 'All Courses',
    rounds: [
      { roundNumber: 1, roundName: 'Aptitude' },
      { roundNumber: 2, roundName: 'GD' },
      { roundNumber: 3, roundName: 'Technical' },
      { roundNumber: 4, roundName: 'HR' },
    ],
  });

  console.log('Seeded successfully!');
  console.log('Admin login  → PRN: ADMIN001 | Password: Admin@1234');
  console.log('Student login → PRN: PRN001  | Password: Student@1234');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });