/**
 * Zod schemas for OrgUnit and OfficerProfile validation
 */

import { z } from 'zod';

// OrgUnit Schemas
export const createOrgUnitSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(200),
    code: z.string().max(50).transform(val => val.toUpperCase()).optional(),
    type: z.enum(['HQ', 'Division', 'Office', 'Section']),
    parentUnit: z.string().optional(),
    level: z.number().int().min(0).max(5).optional().default(0),
    address: z.object({
      street: z.string().optional(),
      city: z.string().optional(),
      district: z.string().optional(),
      province: z.string().optional(),
      country: z.string().default('Bangladesh'),
      postalCode: z.string().optional(),
    }).optional(),
    contactInfo: z.object({
      phone: z.string().optional(),
      email: z.union([z.string().email(), z.literal('')]).optional(),
      fax: z.string().optional(),
    }).optional(),
    headOfficer: z.string().optional(),
    establishedDate: z.string().datetime().optional(),
    metadata: z.record(z.any()).optional(),
  }),
});

export const updateOrgUnitSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    code: z.string().min(1).max(50).transform(val => val.toUpperCase()).optional(),
    type: z.enum(['HQ', 'Division', 'Office', 'Section']).optional(),
    parentUnit: z.string().nullable().optional(),
    level: z.number().int().min(0).max(5).optional(),
    address: z.object({
      street: z.string().optional(),
      city: z.string().optional(),
      district: z.string().optional(),
      province: z.string().optional(),
      country: z.string().optional(),
      postalCode: z.string().optional(),
    }).optional(),
    contactInfo: z.object({
      phone: z.string().optional(),
      email: z.string().email().optional(),
      fax: z.string().optional(),
    }).optional(),
    headOfficer: z.string().nullable().optional(),
    isActive: z.boolean().optional(),
    establishedDate: z.string().datetime().optional(),
    metadata: z.record(z.any()).optional(),
  }),
});

// OfficerProfile Schemas
export const createOfficerProfileSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(200),
    orgUnit: z.string().min(1, 'Organization Unit is required'),
    office: z.string().min(1, 'Office is required'),
    designation: z.string().min(1, 'Designation is required'),
    email: z.string().email('Valid email is required'),
    password: z.string().min(6, 'Password must be at least 6 characters').optional(),
    role: z.enum(['officer', 'store_keeper', 'admin']).default('officer'),
    phoneOffice: z.string().optional(),
    intercom: z.string().optional(),
    roomNo: z.string().optional(),
    mobile: z.string().optional(),
    fax: z.string().optional(),
    photo: z.string().optional(),
  }),
});

export const updateOfficerProfileSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    orgUnit: z.string().optional(),
    office: z.string().optional(),
    designation: z.string().optional(),
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
    role: z.enum(['officer', 'store_keeper', 'admin']).optional(),
    phoneOffice: z.string().optional(),
    intercom: z.string().optional(),
    roomNo: z.string().optional(),
    mobile: z.string().optional(),
    fax: z.string().optional(),
    photo: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const searchOfficersSchema = z.object({
  query: z.object({
    q: z.string().optional(),
    orgUnit: z.string().optional(),
    office: z.string().optional(),
    designation: z.string().optional(),
    page: z.string().transform(Number).pipe(z.number().int().min(1)).default('1'),
    limit: z.string().transform(Number).pipe(z.number().int().min(1).max(100)).default('20'),
  }),
});
