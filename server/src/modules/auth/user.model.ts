import mongoose, { Document, Model, Schema } from 'mongoose';
import { hashPassword, verifyPassword } from '../../utils/password';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  passwordHash: string;
  roles: string[];
  isActive: boolean;
  emailVerified: boolean;
  officerProfile?: mongoose.Types.ObjectId; // Reference to OfficerProfile
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      select: false, // Never include in queries by default
    },
    roles: {
      type: [String],
      default: ['user'],
      enum: ['user', 'admin', 'moderator'],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    officerProfile: {
      type: Schema.Types.ObjectId,
      ref: 'OfficerProfile',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        // Remove sensitive fields from JSON output
        const { passwordHash, __v, ...rest } = ret;
        return rest;
      },
    },
    toObject: {
      transform: (_doc, ret) => {
        const { passwordHash, __v, ...rest } = ret;
        return rest;
      },
    },
  }
);

// Indexes
userSchema.index({ isActive: 1, emailVerified: 1 });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) {
    return next();
  }

  try {
    this.passwordHash = await hashPassword(this.passwordHash);
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return verifyPassword(candidatePassword, this.passwordHash);
};

export const User: Model<IUser> = mongoose.model<IUser>('User', userSchema);
