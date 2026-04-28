/**
 * OrgUnit Model - Hierarchical organization structure
 * Supports tree structure: HQ → Division → Office
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

export type OrgUnitType = 'HQ' | 'Division' | 'Office' | 'Section';

export interface IOrgUnit extends Document {
  name: string;
  code?: string; // Optional code (e.g., "HQ-001", "DIV-KTM")
  type: OrgUnitType;
  parentUnit?: mongoose.Types.ObjectId; // Reference to parent OrgUnit
  level: number; // 0=HQ, 1=Division, 2=Office, 3=Section
  address?: {
    street?: string;
    city?: string;
    district?: string;
    province?: string;
    country?: string;
    postalCode?: string;
  };
  contactInfo?: {
    phone?: string;
    email?: string;
    fax?: string;
  };
  headOfficer?: mongoose.Types.ObjectId; // Reference to OfficerProfile
  isActive: boolean;
  establishedDate?: Date;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const orgUnitSchema = new Schema<IOrgUnit>(
  {
    name: {
      type: String,
      required: [true, 'Organization unit name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    code: {
      type: String,
      required: false,
      sparse: true,
      uppercase: true,
      trim: true,
      maxlength: [50, 'Code cannot exceed 50 characters'],
      index: true,
    },
    type: {
      type: String,
      enum: {
        values: ['HQ', 'Division', 'Office', 'Section'],
        message: '{VALUE} is not a valid organization type',
      },
      required: [true, 'Organization type is required'],
      index: true,
    },
    parentUnit: {
      type: Schema.Types.ObjectId,
      ref: 'OrgUnit',
      default: null,
      index: true,
    },
    level: {
      type: Number,
      required: true,
      min: 0,
      max: 5,
      index: true,
    },
    address: {
      street: String,
      city: String,
      district: String,
      province: String,
      country: { type: String, default: 'Nepal' },
      postalCode: String,
    },
    contactInfo: {
      phone: String,
      email: {
        type: String,
        lowercase: true,
        trim: true,
      },
      fax: String,
    },
    headOfficer: {
      type: Schema.Types.ObjectId,
      ref: 'OfficerProfile',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    establishedDate: {
      type: Date,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for hierarchy queries
orgUnitSchema.index({ parentUnit: 1, isActive: 1 });
orgUnitSchema.index({ type: 1, isActive: 1 });

// Prevent circular references in parent-child relationship
orgUnitSchema.pre('save', async function (next) {
  if (this.isModified('parentUnit') && this.parentUnit) {
    // Check if setting self as parent
    if (this.parentUnit.equals(this._id)) {
      throw new Error('An organization unit cannot be its own parent');
    }

    // Check for circular reference by traversing up the tree
    let currentId: mongoose.Types.ObjectId | null = this.parentUnit;
    const visited = new Set<string>();
    visited.add(this._id.toString());

    while (currentId) {
      const currentIdStr = currentId.toString();
      if (visited.has(currentIdStr)) {
        throw new Error('Circular reference detected in organization hierarchy');
      }
      visited.add(currentIdStr);

      const parent = await OrgUnit.findById(currentId).select('parentUnit');
      if (!parent?.parentUnit) {
        currentId = null;
        break;
      }
      currentId = parent.parentUnit as mongoose.Types.ObjectId;
    }
  }
  next();
});

// Virtual for children (populate in queries)
orgUnitSchema.virtual('children', {
  ref: 'OrgUnit',
  localField: '_id',
  foreignField: 'parentUnit',
});

// Instance method to get full hierarchy path
orgUnitSchema.methods.getHierarchyPath = async function (): Promise<string[]> {
  const path: string[] = [this.name];
  let current = this as IOrgUnit | null;

  while (current?.parentUnit) {
    const parent = await OrgUnit.findById(current.parentUnit);
    if (!parent) {
      break;
    }
    path.unshift(parent.name);
    current = parent as unknown as IOrgUnit;
  }

  return path;
};

// Static method to get organization tree
orgUnitSchema.statics.getTree = async function (
  rootId?: mongoose.Types.ObjectId
): Promise<any> {
  const buildTree = async (parentId: mongoose.Types.ObjectId | null): Promise<any[]> => {
    const nodes = await this.find({ parentUnit: parentId, isActive: true })
      .populate('headOfficer', 'name rank')
      .sort({ code: 1 })
      .lean();

    return Promise.all(
      nodes.map(async (node: any) => ({
        ...node,
        children: await buildTree(node._id),
      }))
    );
  };

  return buildTree(rootId || null);
};

const OrgUnit: Model<IOrgUnit> = mongoose.model<IOrgUnit>('OrgUnit', orgUnitSchema);

export default OrgUnit;
