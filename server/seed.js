require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Event = require('./models/Event');
const Registration = require('./models/Registration');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Registration.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@college.edu',
      password: 'password123',
      role: 'admin',
    });

    const organizer = await User.create({
      name: 'Dr. Sarah Johnson',
      email: 'organizer@college.edu',
      password: 'password123',
      role: 'organizer',
    });

    const student1 = await User.create({
      name: 'Gandharv Krishna',
      email: 'student@college.edu',
      password: 'password123',
      role: 'student',
    });

    const student2 = await User.create({
      name: 'Aisha Patel',
      email: 'aisha@college.edu',
      password: 'password123',
      role: 'student',
    });

    const now = new Date();
    const daysFromNow = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    const events = await Event.insertMany([
      {
        title: 'Blockchain Technology Workshop',
        description:
          'Learn the fundamentals of blockchain technology, smart contracts, and build your first decentralized application with hands-on guidance.',
        category: 'Technology',
        venue: 'Tech Lab A',
        date: daysFromNow(7),
        registrationDeadline: daysFromNow(5),
        maxCapacity: 50,
        createdBy: organizer._id,
        status: 'active',
      },
      {
        title: 'Cultural Night 2026',
        description:
          'Join us for an unforgettable evening of cultural performances, music, dance, and celebrations across campus.',
        category: 'Cultural',
        venue: 'Main Auditorium',
        date: daysFromNow(12),
        registrationDeadline: daysFromNow(10),
        maxCapacity: 200,
        createdBy: organizer._id,
        status: 'active',
      },
      {
        title: 'AI & Machine Learning Bootcamp',
        description:
          'A full-day intensive bootcamp covering neural networks, Python ML pipelines, and real-world deployment.',
        category: 'Workshop',
        venue: 'Innovation Center 204',
        date: daysFromNow(18),
        registrationDeadline: daysFromNow(15),
        maxCapacity: 40,
        createdBy: organizer._id,
        status: 'active',
      },
      {
        title: 'Inter-College Hackathon',
        description:
          '24-hour coding marathon where teams build innovative solutions for campus and community challenges.',
        category: 'Competition',
        venue: 'Engineering Block Hall',
        date: daysFromNow(25),
        registrationDeadline: daysFromNow(20),
        maxCapacity: 100,
        createdBy: admin._id,
        status: 'active',
      },
      {
        title: 'Annual Sports Meet',
        description:
          'Track and field events, badminton, basketball, and relay races open to all departments.',
        category: 'Sports',
        venue: 'University Stadium',
        date: daysFromNow(-10),
        registrationDeadline: daysFromNow(-12),
        maxCapacity: 150,
        createdBy: organizer._id,
        status: 'active',
      },
      {
        title: 'Career & Resume Clinic',
        description:
          'One-on-one resume reviews and mock interviews with industry alumni and placement mentors.',
        category: 'Seminar',
        venue: 'Placement Cell Room 1',
        date: daysFromNow(-20),
        registrationDeadline: daysFromNow(-22),
        maxCapacity: 60,
        createdBy: organizer._id,
        status: 'active',
      },
    ]);

    await Registration.insertMany([
      { user: student1._id, event: events[1]._id, status: 'registered' },
      { user: student1._id, event: events[4]._id, status: 'registered' },
      { user: student2._id, event: events[0]._id, status: 'registered' },
      { user: student2._id, event: events[1]._id, status: 'registered' },
    ]);

    console.log('Seed completed successfully!');
    console.log('Demo accounts (password: password123):');
    console.log('  Admin:     admin@college.edu');
    console.log('  Organizer: organizer@college.edu');
    console.log('  Student 1: student@college.edu');
    console.log('  Student 2: aisha@college.edu');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
