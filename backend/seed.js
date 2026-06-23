// ===== SKILL-BARTER HUB — DATABASE VIVA SEEDER =====
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Skill = require('./models/Skill');
require('dotenv').config();

// Fallback MongoDB connection URI if your .env isn't loaded
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/skillbarter';

const seedDatabase = async () => {
  try {
    console.log('🔄 Connecting to database to seed mock data...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected safely to MongoDB.');

    // 1. Purge old records to prevent duplication errors during presentation dry-runs
    await User.deleteMany({});
    await Skill.deleteMany({});
    console.log('🗑️ Existing collections wiped clean.');

    // 2. Encrypt a standard password for the mock users
    const salt = await bcrypt.genSalt(10);
    const mockPassword = await bcrypt.hash('viva2026', salt);

    console.log('🔑 Generating cryptographically secure mock accounts...');
    
    // 3. Insert diversified users to show balance differences in the Wallet section
    const users = await User.insertMany([
      {
        name: 'Alex Kim',
        email: 'alex@example.com',
        password: mockPassword,
        credits: 8,
        totalEarned: 14,
        totalSpent: 6,
        sessionsDone: 5
      },
      {
        name: 'Sara Patel',
        email: 'sara@example.com',
        password: mockPassword,
        credits: 11,
        totalEarned: 15,
        totalSpent: 4,
        sessionsDone: 3
      },
      {
        name: 'James Wu',
        email: 'james@example.com',
        password: mockPassword,
        credits: 4,
        totalEarned: 8,
        totalSpent: 4,
        sessionsDone: 4
      },
      {
        name: 'Ananya Raj',
        email: 'ananya@example.com',
        password: mockPassword,
        credits: 15,
        totalEarned: 20,
        totalSpent: 5,
        sessionsDone: 6
      }
    ]);

    console.log(`👤 ${users.length} Mock user profiles successfully registered.`);

    // 4. Map listings to the generated User ObjectIDs to satisfy foreign-key relational integrity
    console.log('📦 Mapping skill listing data components...');
    const skillsData = [
      {
        name: 'Python Programming & Automation',
        category: 'Technology',
        desc: 'Learn Python from scratch — covering variables, loops, OOP logic, and writing your very first custom automation web-scraper script.',
        hours: 2,
        emoji: '🐍',
        owner: users[0]._id, // Owned by Alex Kim
        ownerName: users[0].name,
        initials: 'AK'
      },
      {
        name: 'Canva & Interface Brand Design',
        category: 'Design',
        desc: 'Build stunning social media grid graphics, high-fidelity brand kits, and presentation slide decks using Canva Pro templates.',
        hours: 1,
        emoji: '🎨',
        owner: users[1]._id, // Owned by Sara Patel
        ownerName: users[1].name,
        initials: 'SP'
      },
      {
        name: 'Acoustic Guitar Foundations',
        category: 'Music',
        desc: 'Basic open chord shapes, timing, strumming patterns, and your first 3 beginner-friendly acoustic pop songs explained step-by-step.',
        hours: 1,
        emoji: '🎸',
        owner: users[2]._id, // Owned by James Wu
        ownerName: users[2].name,
        initials: 'JW'
      },
      {
        name: 'Conversational French Dialogues',
        category: 'Languages',
        desc: 'Master fundamental pronunciation, essential travel phrases, ordering at restaurants, and everyday casual small talk scenarios.',
        hours: 2,
        emoji: '🇫🇷',
        owner: users[3]._id, // Owned by Ananya Raj
        ownerName: users[3].name,
        initials: 'AR'
      },
      {
        name: 'Node.js & Express REST API Setup',
        category: 'Technology',
        desc: 'Deep-dive into backend logic. Learn asynchronous middleware handling, routing, request parsing, and connecting securely to MongoDB clusters.',
        hours: 3,
        emoji: '💻',
        owner: users[0]._id, // Owned by Alex Kim
        ownerName: users[0].name,
        initials: 'AK'
      },
      {
        name: 'Authentic Italian Pasta Masterclass',
        category: 'Cooking',
        desc: 'Learn to knead fresh egg pasta dough completely by hand and cook an authentic, traditional creamy carbonara sauce completely from scratch.',
        hours: 1,
        emoji: '🍝',
        owner: users[1]._id, // Owned by Sara Patel
        ownerName: users[1].name,
        initials: 'SP'
      }
    ];

    await Skill.insertMany(skillsData);
    console.log('✨ Skill listings mapped to owners and fully seeded!');

    console.log('\n🚀 DATABASE READY FOR VIVA PRESENTATION 🚀');
    console.log('Use these accounts to test login tracking:');
    console.log('📧 Email: alex@example.com  |  🔑 Password: viva2026');
    console.log('📧 Email: sara@example.com  |  🔑 Password: viva2026');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Critical error seeding database:', error.message);
    process.exit(1);
  }
};

seedDatabase();