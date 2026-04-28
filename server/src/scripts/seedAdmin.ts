/**
 * Seed script to create the initial admin officer
 * Run with: npx ts-node src/scripts/seedAdmin.ts
 */

import mongoose from 'mongoose';
import { env } from '../config/env';
import OfficerProfile from '../modules/orgUnit/officerProfile.model';
import Office from '../modules/office/office.model';
import Designation from '../modules/designation/designation.model';
import OrgUnit from '../modules/orgUnit/orgUnit.model';

const ADMIN_EMAIL = 'bitoron@bfsa.gov.bd';
const ADMIN_PASSWORD = 'Admin@123';
const ADMIN_NAME = 'System Administrator';

async function seedAdmin() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await OfficerProfile.findOne({ email: ADMIN_EMAIL });
    if (existingAdmin) {
      console.log('⚠️  Admin officer already exists with email:', ADMIN_EMAIL);
      await mongoose.disconnect();
      return;
    }

    // Create or find required master data
    console.log('📦 Creating master data...');

    // Create HQ org unit if not exists
    let orgUnit = await OrgUnit.findOne({ type: 'HQ' });
    if (!orgUnit) {
      orgUnit = await OrgUnit.create({
        name: 'BFSA Headquarters',
        code: 'BFSA-HQ',
        type: 'HQ',
        level: 0,
        isActive: true,
      });
      console.log('   ✅ Created HQ org unit');
    }

    // Create default office if not exists
    let office = await Office.findOne({ name: 'Admin Office' });
    if (!office) {
      office = await Office.create({
        name: 'Admin Office',
        isActive: true,
      });
      console.log('   ✅ Created Admin Office');
    }

    // Create default designation if not exists
    let designation = await Designation.findOne({ name: 'System Administrator' });
    if (!designation) {
      designation = await Designation.create({
        name: 'System Administrator',
        isActive: true,
      });
      console.log('   ✅ Created System Administrator designation');
    }

    // Create admin officer
    console.log('👤 Creating admin officer...');
    await OfficerProfile.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD, // Will be hashed by pre-save hook
      role: 'admin',
      orgUnit: orgUnit._id,
      office: office._id,
      designation: designation._id,
      isActive: true,
    });

    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ Admin officer created successfully!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');
    console.log('   Login Credentials:');
    console.log('   Email:    ', ADMIN_EMAIL);
    console.log('   Password: ', ADMIN_PASSWORD);
    console.log('');
    console.log('   ⚠️  Please change the password after first login!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seedAdmin();
