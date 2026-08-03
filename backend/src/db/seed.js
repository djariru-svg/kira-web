const bcryptjs = require('bcryptjs');
const { query } = require('./connection');
const logger = require('../utils/logger');
require('dotenv').config();

const seedAdminUser = async () => {
  try {
    // Initialize database connection first
    const { initializeDb } = require('./connection');
    await initializeDb();

    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'password';

    // Hash password
    const salt = await bcryptjs.genSalt(10);
    const passwordHash = await bcryptjs.hash(adminPassword, salt);

    // Check if admin exists
    const existingAdmin = await query(
      'SELECT id FROM admins WHERE username = ?',
      [adminUsername]
    );

    if (existingAdmin.length === 0) {
      await query(
        'INSERT INTO admins (username, password_hash) VALUES (?, ?)',
        [adminUsername, passwordHash]
      );
      console.log(`✅ Admin user created: ${adminUsername}`);
      console.log(`📝 Default password: ${adminPassword}`);
      console.log('⚠️  Please change this password after first login!');
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seedAdminUser();
