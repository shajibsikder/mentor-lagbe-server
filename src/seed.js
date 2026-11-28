const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Tuition = require('./models/Tuition');
const Application = require('./models/Application');
const Payment = require('./models/Payment');

const sampleTuitions = [
  {
    title: 'HSC Higher Math & Calculus Intensive Batch',
    subject: 'Mathematics',
    classLevel: 'HSC / Class 11-12',
    mode: 'Offline',
    location: 'Dhanmondi, Dhaka',
    monthlyFee: 4500,
    daysPerWeek: 4,
    bannerImage: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&q=80',
    description:
      'Complete HSC Higher Math 1st & 2nd paper coverage with weekly model tests, CQ/MCQ problem solving, and board question analysis.',
    tutorName: 'Tanvir Ahmed',
    tutorEmail: 'tutor@mentorlagbe.com',
    approvalStatus: 'approved',
    isActive: true,
    reviews: [
      {
        studentName: 'Nadia Islam',
        studentEmail: 'student@mentorlagbe.com',
        rating: 5,
        comment: 'Tanvir sir explains calculus concepts very clearly. My test scores improved a lot!',
      },
    ],
  },
  {
    title: 'IELTS Academic & General 7.5+ Target Course',
    subject: 'English',
    classLevel: 'IELTS / University',
    mode: 'Online',
    location: 'Zoom / Google Meet',
    monthlyFee: 6000,
    daysPerWeek: 3,
    bannerImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&q=80',
    description:
      'Focused 1-on-1 and small-batch IELTS preparation covering Speaking mock interviews, Writing Task 1 & 2 feedback, and Reading strategies.',
    tutorName: 'Farhana Rahman',
    tutorEmail: 'farhana.tutor@mentorlagbe.com',
    approvalStatus: 'approved',
    isActive: true,
  },
  {
    title: 'SSC Physics & Mechanics Concept Builder',
    subject: 'Physics',
    classLevel: 'SSC / Class 9-10',
    mode: 'Offline',
    location: 'Uttara Sector 7, Dhaka',
    monthlyFee: 3500,
    daysPerWeek: 3,
    bannerImage: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=800&q=80',
    description:
      'Strong foundation in Physics with practical demonstrations, math problem solving, and chapter-wise assessments for SSC candidates.',
    tutorName: 'Tanvir Ahmed',
    tutorEmail: 'tutor@mentorlagbe.com',
    approvalStatus: 'approved',
    isActive: true,
  },
  {
    title: 'Full-Stack Web Development (JavaScript & React)',
    subject: 'Programming',
    classLevel: 'University / Beginner',
    mode: 'Online',
    location: 'Live Online + Discord',
    monthlyFee: 5500,
    daysPerWeek: 3,
    bannerImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80',
    description:
      'Learn modern JavaScript, React, Next.js, and Express by building real-world projects with weekly code reviews and mentorship.',
    tutorName: 'Rafiqul Hasan',
    tutorEmail: 'rafiq.tutor@mentorlagbe.com',
    approvalStatus: 'approved',
    isActive: true,
  },
  {
    title: 'O-Level Chemistry Complete Syllabus & Past Papers',
    subject: 'Chemistry',
    classLevel: 'O-Level',
    mode: 'Online',
    location: 'Online Live Class',
    monthlyFee: 5000,
    daysPerWeek: 3,
    bannerImage: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&q=80',
    description:
      'Cambridge O-Level Chemistry (5070) topic-by-topic mastery with ATP paper practice and 10-year past paper solving.',
    tutorName: 'Farhana Rahman',
    tutorEmail: 'farhana.tutor@mentorlagbe.com',
    approvalStatus: 'approved',
    isActive: true,
  },
  {
    title: 'Class 8 General Math & Science Foundation',
    subject: 'Mathematics',
    classLevel: 'Class 6-8',
    mode: 'Offline',
    location: 'Mirpur 10, Dhaka',
    monthlyFee: 3000,
    daysPerWeek: 4,
    bannerImage: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80',
    description:
      'Personalized home and small-group mentoring for Class 8 students to build confidence in Algebra, Geometry, and General Science.',
    tutorName: 'Tanvir Ahmed',
    tutorEmail: 'tutor@mentorlagbe.com',
    approvalStatus: 'approved',
    isActive: true,
  },
  {
    title: 'HSC Organic Chemistry & Quantitative Analysis',
    subject: 'Chemistry',
    classLevel: 'HSC / Class 11-12',
    mode: 'Offline',
    location: 'Banani, Dhaka',
    monthlyFee: 4800,
    daysPerWeek: 3,
    bannerImage: 'https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?w=800&q=80',
    description:
      'Master organic reaction mechanisms, conversions, and stoichiometry with printed lecture sheets and bi-weekly exams.',
    tutorName: 'Farhana Rahman',
    tutorEmail: 'farhana.tutor@mentorlagbe.com',
    approvalStatus: 'approved',
    isActive: true,
  },
  {
    title: 'Python Programming & Data Structures for Beginners',
    subject: 'Programming',
    classLevel: 'University / Beginner',
    mode: 'Online',
    location: 'Google Meet',
    monthlyFee: 4000,
    daysPerWeek: 3,
    bannerImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80',
    description:
      'Step-by-step Python fundamentals, OOP, and problem solving on LeetCode/Codeforces for university freshmen and beginners.',
    tutorName: 'Rafiqul Hasan',
    tutorEmail: 'rafiq.tutor@mentorlagbe.com',
    approvalStatus: 'approved',
    isActive: true,
  },
  {
    title: 'A-Level Physics Mechanics & Waves',
    subject: 'Physics',
    classLevel: 'A-Level',
    mode: 'Online',
    location: 'Zoom Interactive Whiteboard',
    monthlyFee: 6500,
    daysPerWeek: 3,
    bannerImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80',
    description:
      'Edexcel and Cambridge A-Level Physics tutoring with mark-scheme-focused structured answers and past paper drills.',
    tutorName: 'Tanvir Ahmed',
    tutorEmail: 'tutor@mentorlagbe.com',
    approvalStatus: 'approved',
    isActive: true,
  },
  {
    title: 'SSC English Grammar & Writing Excellence',
    subject: 'English',
    classLevel: 'SSC / Class 9-10',
    mode: 'Offline',
    location: 'Bashundhara R/A, Dhaka',
    monthlyFee: 3200,
    daysPerWeek: 3,
    bannerImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80',
    description:
      'Complete SSC English 1st & 2nd paper grammar rules, paragraph/essay writing techniques, and vocabulary building.',
    tutorName: 'Farhana Rahman',
    tutorEmail: 'farhana.tutor@mentorlagbe.com',
    approvalStatus: 'approved',
    isActive: true,
  },
  {
    title: 'HSC Biology & Medical Admission Prep',
    subject: 'Biology',
    classLevel: 'HSC / Class 11-12',
    mode: 'Offline',
    location: 'Farmgate, Dhaka',
    monthlyFee: 4500,
    daysPerWeek: 4,
    bannerImage: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=800&q=80',
    description:
      'Line-by-line textbook coverage of Botany & Zoology with diagram practice and MCQ speed tests for HSC and medical aspirants.',
    tutorName: 'Rafiqul Hasan',
    tutorEmail: 'rafiq.tutor@mentorlagbe.com',
    approvalStatus: 'approved',
    isActive: true,
  },
  {
    title: 'HSC ICT, C Programming & Database Batch',
    subject: 'ICT',
    classLevel: 'HSC / Class 11-12',
    mode: 'Online',
    location: 'Live Online Class',
    monthlyFee: 2800,
    daysPerWeek: 2,
    bannerImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
    description:
      'Number systems, logic gates, HTML, C programming, and SQL database covered clearly with hands-on coding exercises.',
    tutorName: 'Rafiqul Hasan',
    tutorEmail: 'rafiq.tutor@mentorlagbe.com',
    approvalStatus: 'approved',
    isActive: true,
  },
];

async function seedDatabase() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return;
  }

  const adminPassword = await bcrypt.hash('Admin123!', 10);
  const tutorPassword = await bcrypt.hash('Tutor123!', 10);
  const studentPassword = await bcrypt.hash('Student123!', 10);

  await User.insertMany([
    {
      name: 'Admin MentorLagbe',
      email: 'admin@mentorlagbe.com',
      password: adminPassword,
      role: 'admin',
      plan: 'pro',
      phone: '+880 1700-000001',
      bio: 'Platform Administrator at MentorLagbe.',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80',
    },
    {
      name: 'Tanvir Ahmed',
      email: 'tutor@mentorlagbe.com',
      password: tutorPassword,
      role: 'tutor',
      plan: 'pro',
      phone: '+880 1711-223344',
      bio: 'BUET CSE graduate with 6+ years of experience teaching Mathematics and Physics.',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
    },
    {
      name: 'Farhana Rahman',
      email: 'farhana.tutor@mentorlagbe.com',
      password: tutorPassword,
      role: 'tutor',
      plan: 'free',
      phone: '+880 1811-556677',
      bio: 'IELTS 8.5 scorer & Chemistry instructor.',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80',
    },
    {
      name: 'Rafiqul Hasan',
      email: 'rafiq.tutor@mentorlagbe.com',
      password: tutorPassword,
      role: 'tutor',
      plan: 'pro',
      phone: '+880 1911-889900',
      bio: 'Software Engineer & EdTech Mentor.',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80',
    },
    {
      name: 'Nadia Islam',
      email: 'student@mentorlagbe.com',
      password: studentPassword,
      role: 'student',
      plan: 'free',
      phone: '+880 1611-334455',
      bio: 'HSC Science student preparing for board exams and university admission.',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80',
    },
  ]);

  const createdTuitions = await Tuition.insertMany(sampleTuitions);

  // Create a pending tuition so Admin can test approval flow right away
  await Tuition.create({
    title: 'University Admission Math & Physics Crash Course',
    subject: 'Mathematics',
    classLevel: 'Admission',
    mode: 'Online',
    location: 'Live Zoom',
    monthlyFee: 5000,
    daysPerWeek: 4,
    bannerImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&q=80',
    description: 'Intensive admission preparation for BUET, DU, and CKRUET aspirants.',
    tutorName: 'Tanvir Ahmed',
    tutorEmail: 'tutor@mentorlagbe.com',
    approvalStatus: 'pending',
    isActive: true,
  });

  // Sample applications
  await Application.insertMany([
    {
      tuitionId: createdTuitions[0]._id,
      tuitionTitle: createdTuitions[0].title,
      subject: createdTuitions[0].subject,
      monthlyFee: createdTuitions[0].monthlyFee,
      tutorEmail: createdTuitions[0].tutorEmail,
      studentName: 'Nadia Islam',
      studentEmail: 'student@mentorlagbe.com',
      studentPhone: '+880 1611-334455',
      preferredSchedule: 'Sun, Tue, Thu — 5:00 PM',
      studentNote: 'Looking forward to strengthening my Calculus fundamentals.',
      status: 'accepted',
    },
    {
      tuitionId: createdTuitions[1]._id,
      tuitionTitle: createdTuitions[1].title,
      subject: createdTuitions[1].subject,
      monthlyFee: createdTuitions[1].monthlyFee,
      tutorEmail: createdTuitions[1].tutorEmail,
      studentName: 'Nadia Islam',
      studentEmail: 'student@mentorlagbe.com',
      studentPhone: '+880 1611-334455',
      preferredSchedule: 'Fri, Sat — 8:00 PM',
      studentNote: 'Targeting IELTS 7.5 within 3 months.',
      status: 'pending',
    },
  ]);

  // Sample payment record for Admin transactions view
  await Payment.create({
    userEmail: 'tutor@mentorlagbe.com',
    userName: 'Tanvir Ahmed',
    userRole: 'tutor',
    planName: 'Pro Tutor Plan',
    amount: 15,
    currency: 'USD',
    transactionId: 'pi_demo_3QxMentorLagbe01',
    stripeSessionId: 'cs_test_demo_mentorlagbe_01',
    paymentStatus: 'paid',
  });

  console.log('Seeded MentorLagbe database with users, 12+ tuitions, applications & payments');
}

if (require.main === module) {
  const { connectDB } = require('./config/db');
  connectDB()
    .then(() => seedDatabase())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
