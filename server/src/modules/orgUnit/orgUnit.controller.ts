/**
 * OrgUnit & OfficerProfile Controllers
 */

import { Request, Response } from 'express';
import { Types } from 'mongoose';
import OrgUnit from './orgUnit.model';
import OfficerProfile from './officerProfile.model';
import { NotFoundError, ValidationError as AppValidationError } from '../../utils/errors';
import { logger } from '../../config/logger';

// OrgUnit Controllers
export const createOrgUnit = async (req: Request, res: Response) => {
  const orgUnit = await OrgUnit.create(req.body);

  logger.info({ orgUnitId: orgUnit._id }, 'Organization unit created');

  res.status(201).json({
    success: true,
    data: orgUnit,
  });
};

export const getOrgUnits = async (req: Request, res: Response) => {
  const { type, parentUnit, isActive } = req.query;

  const filter: any = {};
  if (type) filter.type = type;
  if (parentUnit) filter.parentUnit = parentUnit;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const orgUnits = await OrgUnit.find(filter)
    .populate('parentUnit', 'name code type')
    .populate('headOfficer', 'name rank designation')
    .sort({ code: 1 });

  res.json({
    success: true,
    data: orgUnits,
    count: orgUnits.length,
  });
};

export const getOrgUnit = async (req: Request, res: Response) => {
  const { id } = req.params;

  const orgUnit = await OrgUnit.findById(id)
    .populate('parentUnit', 'name code type')
    .populate('headOfficer', 'name rank designation employeeId');

  if (!orgUnit) {
    throw new NotFoundError('Organization unit not found');
  }

  res.json({
    success: true,
    data: orgUnit,
  });
};

export const getOrgUnitTree = async (req: Request, res: Response) => {
  const { rootId } = req.query;

  const tree = await (OrgUnit as any).getTree(
    rootId ? new Types.ObjectId(rootId as string) : undefined
  );

  res.json({
    success: true,
    data: tree,
  });
};

export const updateOrgUnit = async (req: Request, res: Response) => {
  const { id } = req.params;

  const orgUnit = await OrgUnit.findByIdAndUpdate(
    id,
    req.body,
    { new: true, runValidators: true }
  )
    .populate('parentUnit', 'name code type')
    .populate('headOfficer', 'name rank designation');

  if (!orgUnit) {
    throw new NotFoundError('Organization unit not found');
  }

  logger.info({ orgUnitId: orgUnit._id }, 'Organization unit updated');

  res.json({
    success: true,
    data: orgUnit,
  });
};

export const deleteOrgUnit = async (req: Request, res: Response) => {
  const { id } = req.params;

  // Check if org unit has children
  const children = await OrgUnit.countDocuments({ parentUnit: id });
  if (children > 0) {
    throw new AppValidationError('Cannot delete organization unit with child units');
  }

  // Check if org unit has officers
  const officers = await OfficerProfile.countDocuments({ orgUnit: id });
  if (officers > 0) {
    throw new AppValidationError('Cannot delete organization unit with assigned officers');
  }

  const orgUnit = await OrgUnit.findByIdAndDelete(id);

  if (!orgUnit) {
    throw new NotFoundError('Organization unit not found');
  }

  logger.info({ orgUnitId: id }, 'Organization unit deleted');

  res.json({
    success: true,
    message: 'Organization unit deleted successfully',
  });
};

// OfficerProfile Controllers
export const createOfficerProfile = async (req: Request, res: Response) => {
  const officer = await OfficerProfile.create(req.body);

  await officer.populate([
    { path: 'orgUnit', select: 'name' },
    { path: 'office', select: 'name' },
    { path: 'designation', select: 'name' },
  ]);

  logger.info({ officerId: officer._id }, 'Officer profile created');

  res.status(201).json({
    success: true,
    data: officer,
  });
};

export const getOfficerProfiles = async (req: Request, res: Response) => {
  const { orgUnit, office, designation } = req.query;

  const filter: any = { isActive: true };
  if (orgUnit) filter.orgUnit = orgUnit;
  if (office) filter.office = office;
  if (designation) filter.designation = designation;

  const officers = await OfficerProfile.find(filter)
    .populate('orgUnit', 'name')
    .populate('office', 'name')
    .populate('designation', 'name')
    .sort({ name: 1 });

  res.json({
    success: true,
    data: officers,
    count: officers.length,
  });
};

export const searchOfficers = async (req: Request, res: Response) => {
  const { q, orgUnit, office, designation, page = '1', limit = '20' } = req.query;

  const result = await (OfficerProfile as any).searchOfficers({
    query: q as string,
    orgUnit: orgUnit as string,
    office: office as string,
    designation: designation as string,
    page: Number(page),
    limit: Number(limit),
  });

  res.json({
    success: true,
    ...result,
  });
};

export const getOfficerProfile = async (req: Request, res: Response) => {
  const { id } = req.params;

  const officer = await OfficerProfile.findById(id)
    .populate('orgUnit', 'name')
    .populate('office', 'name')
    .populate('designation', 'name');

  if (!officer) {
    throw new NotFoundError('Officer profile not found');
  }

  res.json({
    success: true,
    data: officer,
  });
};

export const updateOfficerProfile = async (req: Request, res: Response) => {
  const { id } = req.params;

  const officer = await OfficerProfile.findByIdAndUpdate(
    id,
    req.body,
    { new: true, runValidators: true }
  )
    .populate('orgUnit', 'name')
    .populate('office', 'name')
    .populate('designation', 'name');

  if (!officer) {
    throw new NotFoundError('Officer profile not found');
  }

  logger.info({ officerId: officer._id }, 'Officer profile updated');

  res.json({
    success: true,
    data: officer,
  });
};

export const deleteOfficerProfile = async (req: Request, res: Response) => {
  const { id } = req.params;

  const officer = await OfficerProfile.findByIdAndDelete(id);

  if (!officer) {
    throw new NotFoundError('Officer profile not found');
  }

  logger.info({ officerId: id }, 'Officer profile deleted');

  res.json({
    success: true,
    message: 'Officer profile deleted successfully',
  });
};
