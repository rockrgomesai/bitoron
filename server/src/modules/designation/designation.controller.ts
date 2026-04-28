/**
 * Designation Controllers - CRUD operations
 */

import { Request, Response } from 'express';
import Designation from './designation.model';
import { NotFoundError } from '../../utils/errors';
import { logger } from '../../config/logger';

// Create a new designation
export const createDesignation = async (req: Request, res: Response) => {
  const designation = await Designation.create(req.body);

  logger.info({ designationId: designation._id }, 'Designation created');

  res.status(201).json({
    success: true,
    data: designation,
  });
};

// Get all designations
export const getDesignations = async (req: Request, res: Response) => {
  const { isActive } = req.query;

  const filter: any = {};
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const designations = await Designation.find(filter).sort({ name: 1 });

  res.json({
    success: true,
    data: designations,
    count: designations.length,
  });
};

// Get a single designation by ID
export const getDesignation = async (req: Request, res: Response) => {
  const { id } = req.params;

  const designation = await Designation.findById(id);

  if (!designation) {
    throw new NotFoundError('Designation not found');
  }

  res.json({
    success: true,
    data: designation,
  });
};

// Update a designation
export const updateDesignation = async (req: Request, res: Response) => {
  const { id } = req.params;

  const designation = await Designation.findByIdAndUpdate(
    id,
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!designation) {
    throw new NotFoundError('Designation not found');
  }

  logger.info({ designationId: designation._id }, 'Designation updated');

  res.json({
    success: true,
    data: designation,
  });
};

// Delete a designation
export const deleteDesignation = async (req: Request, res: Response) => {
  const { id } = req.params;

  const designation = await Designation.findByIdAndDelete(id);

  if (!designation) {
    throw new NotFoundError('Designation not found');
  }

  logger.info({ designationId: id }, 'Designation deleted');

  res.json({
    success: true,
    message: 'Designation deleted successfully',
  });
};
