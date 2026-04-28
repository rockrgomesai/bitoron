/**
 * ProductCategory Controller
 */

import { Request, Response, NextFunction } from 'express';
import ProductCategory from './productCategory.model';
import { createSuccessResponse } from '../../middleware/errorHandler';
import { NotFoundError } from '../../utils/errors';
import { logger } from '../../config/logger';

// Get all product categories
export const getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { isActive, page = 1, limit = 50 } = req.query;

    const filter: any = {};
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [categories, total] = await Promise.all([
      ProductCategory.find(filter)
        .sort({ name: 1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      ProductCategory.countDocuments(filter),
    ]);

    res.json(createSuccessResponse({
      data: categories,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    }));
  } catch (error) {
    next(error);
  }
};

// Get single product category
export const getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const category = await ProductCategory.findById(req.params.id).lean();

    if (!category) {
      throw new NotFoundError('Product category not found');
    }

    res.json(createSuccessResponse(category));
  } catch (error) {
    next(error);
  }
};

// Create product category
export const create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const category = await ProductCategory.create(req.body);

    logger.info({ categoryId: category._id, name: category.name }, 'Product category created');

    res.status(201).json(createSuccessResponse(category));
  } catch (error) {
    next(error);
  }
};

// Update product category
export const update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const category = await ProductCategory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).lean();

    if (!category) {
      throw new NotFoundError('Product category not found');
    }

    logger.info({ categoryId: category._id, name: category.name }, 'Product category updated');

    res.json(createSuccessResponse(category));
  } catch (error) {
    next(error);
  }
};

// Delete product category
export const remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const category = await ProductCategory.findByIdAndDelete(req.params.id);

    if (!category) {
      throw new NotFoundError('Product category not found');
    }

    logger.info({ categoryId: category._id, name: category.name }, 'Product category deleted');

    res.json(createSuccessResponse({ message: 'Product category deleted successfully' }));
  } catch (error) {
    next(error);
  }
};
