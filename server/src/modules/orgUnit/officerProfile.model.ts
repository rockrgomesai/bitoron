/**
 * OfficerProfile Model - Simplified officer directory
 * With references to OrgUnit, Office, and Designation
 */

import mongoose, { Schema, Document, Model } from 'mongoose';
import { hashPassword, verifyPassword } from '../../utils/password';

export type OfficerRole = 'officer' | 'store_keeper' | 'admin';

export interface IOfficerProfile extends Document {
  name: string;
  orgUnit: mongoose.Types.ObjectId; // Reference to OrgUnit
  office: mongoose.Types.ObjectId; // Reference to Office
  designation: mongoose.Types.ObjectId; // Reference to Designation
  email: string;
  password?: string; // For login - hashed
  role: OfficerRole;
  phoneOffice?: string;
  intercom?: string;
  roomNo?: string;
  mobile?: string;
  fax?: string;
  photo?: string; // URL or path to photo
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const officerProfileSchema = new Schema<IOfficerProfile>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    orgUnit: {
      type: Schema.Types.ObjectId,
      ref: 'OrgUnit',
      required: [true, 'Organization Unit is required'],
      index: true,
    },
    office: {
      type: Schema.Types.ObjectId,
      ref: 'Office',
      required: [true, 'Office is required'],
      index: true,
    },
    designation: {
      type: Schema.Types.ObjectId,
      ref: 'Designation',
      required: [true, 'Designation is required'],
      index: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      unique: true,
    },
    password: {
      type: String,
      select: false, // Never include in queries by default
    },
    role: {
      type: String,
      enum: ['officer', 'store_keeper', 'admin'],
      default: 'officer',
    },
    phoneOffice: {
      type: String,
      trim: true,
    },
    intercom: {
      type: String,
      trim: true,
    },
    roomNo: {
      type: String,
      trim: true,
    },
    mobile: {
      type: String,
      trim: true,
    },
    fax: {
      type: String,
      trim: true,
    },
    photo: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for search
officerProfileSchema.index({ name: 'text', email: 'text' });
officerProfileSchema.index({ isActive: 1 });

// Static method for search with pagination
officerProfileSchema.statics.searchOfficers = async function (
  {
    query,
    orgUnit,
    office,
    designation,
    page = 1,
    limit = 20,
  }: {
    query?: string;
    orgUnit?: string;
    office?: string;
    designation?: string;
    page?: number;
    limit?: number;
  }
) {
  const filter: any = { isActive: true };

  if (query) {
    filter.$or = [
      { name: { $regex: query, $options: 'i' } },
      { email: { $regex: query, $options: 'i' } },
    ];
  }
  if (orgUnit) {
    filter.orgUnit = orgUnit;
  }
  if (office) {
    filter.office = office;
  }
  if (designation) {
    filter.designation = designation;
  }

  const skip = (page - 1) * limit;

  const [officers, total] = await Promise.all([
    this.find(filter)
      .populate('orgUnit', 'name')
      .populate('office', 'name')
      .populate('designation', 'name')
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    this.countDocuments(filter),
  ]);

  return {
    officers,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Hash password before saving
officerProfileSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }

  try {
    this.password = await hashPassword(this.password);
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Method to compare password
officerProfileSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (!this.password) return false;
  return verifyPassword(candidatePassword, this.password);
};

const OfficerProfile: Model<IOfficerProfile> = mongoose.model<IOfficerProfile>(
  'OfficerProfile',
  officerProfileSchema
);

export default OfficerProfile;
