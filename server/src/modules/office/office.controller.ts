/**
 * Office Controllers - CRUD operations
 */

import { Request, Response } from 'express';
import Office from './office.model';
import { NotFoundError } from '../../utils/errors';
import { logger } from '../../config/logger';

// Create a new office
export const createOffice = async (req: Request, res: Response) => {
  const office = await Office.create(req.body);

  logger.info({ officeId: office._id }, 'Office created');

  res.status(201).json({
    success: true,
    data: office,
  });
};

// Get all offices
export const getOffices = async (req: Request, res: Response) => {
  const { isActive } = req.query;

  const filter: any = {};
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const offices = await Office.find(filter).sort({ name: 1 });

  res.json({
    success: true,
    data: offices,
    count: offices.length,
  });
};

// Get a single office by ID
export const getOffice = async (req: Request, res: Response) => {
  const { id } = req.params;

  const office = await Office.findById(id);

  if (!office) {
    throw new NotFoundError('Office not found');
  }

  res.json({
    success: true,
    data: office,
  });
};

// Update an office
export const updateOffice = async (req: Request, res: Response) => {
  const { id } = req.params;

  const office = await Office.findByIdAndUpdate(
    id,
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!office) {
    throw new NotFoundError('Office not found');
  }

  logger.info({ officeId: office._id }, 'Office updated');

  res.json({
    success: true,
    data: office,
  });
};

// Delete an office
export const deleteOffice = async (req: Request, res: Response) => {
  const { id } = req.params;

  const office = await Office.findByIdAndDelete(id);

  if (!office) {
    throw new NotFoundError('Office not found');
  }

  logger.info({ officeId: id }, 'Office deleted');

  res.json({
    success: true,
    message: 'Office deleted successfully',
  });
};
