import mongoose, { Document, Model, Schema } from 'mongoose';
import { hashToken, verifyTokenHash } from '../../utils/tokenHash';

export interface IRefreshToken extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
  revokedAt?: Date;
  replacedByTokenHash?: string;
  userAgent?: string;
  ip?: string;
  compareToken(candidateToken: string): Promise<boolean>;
}

interface IRefreshTokenModel extends Model<IRefreshToken> {
  hashToken(token: string): Promise<string>;
  cleanupExpired(): Promise<number>;
}

const refreshTokenSchema = new Schema<IRefreshToken, IRefreshTokenModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    revokedAt: {
      type: Date,
      default: null,
      index: true,
    },
    replacedByTokenHash: {
      type: String,
      default: null,
    },
    userAgent: {
      type: String,
      default: null,
    },
    ip: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Compound indexes for efficient queries
refreshTokenSchema.index({ userId: 1, revokedAt: 1 });
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index for auto-cleanup

// Method to compare token
refreshTokenSchema.methods.compareToken = function (candidateToken: string): boolean {
  return verifyTokenHash(candidateToken, this.tokenHash);
};

// Static method to hash token
refreshTokenSchema.statics.hashToken = (token: string): string => {
  return hashToken(token);
};

// Static method to cleanup expired tokens
refreshTokenSchema.statics.cleanupExpired = async function (): Promise<number> {
  const result = await this.deleteMany({
    expiresAt: { $lt: new Date() },
  });
  return result.deletedCount;
};

export const RefreshToken: IRefreshTokenModel = mongoose.model<IRefreshToken, IRefreshTokenModel>(
  'RefreshToken',
  refreshTokenSchema
);
