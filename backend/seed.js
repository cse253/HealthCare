require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medishield')
  .then(async () => {
    console.log('Connected to DB. Seeding...');
    await User.deleteMany({});
    
    const users = [
      { name: 'Super Admin', email: 'super@medishield.com', password: 'Password123!', role: 'Super Admin' },
      { name: 'Admin Jane', email: 'admin@medishield.com', password: 'Password123!', role: 'Admin' },
      { name: 'Dr. Smith', email: 'doctor@medishield.com', password: 'Password123!', role: 'Doctor' },
      { name: 'Nurse Joy', email: 'nurse@medishield.com', password: 'Password123!', role: 'Nurse' },
      { name: 'John Doe', email: 'patient@medishield.com', password: 'Password123!', role: 'Patient' }
    ];

    for (const u of users) { await User.create(u); }
    console.log('Database Seeding Complete!');
    process.exit();
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
