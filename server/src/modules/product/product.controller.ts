/**
 * Product Controller
 */

import { Request, Response, NextFunction } from 'express';
import Product from './product.model';
import { createSuccessResponse } from '../../middleware/errorHandler';
import { NotFoundError } from '../../utils/errors';
import { logger } from '../../config/logger';

// Get all products
export const getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { category, isActive, search, page = 1, limit = 25 } = req.query;

    const filter: any = {};
    if (category) {
      filter.category = category;
    }
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name image')
        .sort({ name: 1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.json(createSuccessResponse({
      data: products,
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

// Get single product
export const getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name image')
      .lean();

    if (!product) {
      throw new NotFoundError('Product not found');
    }

    res.json(createSuccessResponse(product));
  } catch (error) {
    next(error);
  }
};

// Create product
export const create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await Product.create(req.body);
    const populated = await Product.findById(product._id).populate('category', 'name image').lean();

    logger.info(`Product created: ${product.name}`);
    res.status(201).json(createSuccessResponse(populated));
  } catch (error) {
    next(error);
  }
};

// Update product
export const update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('category', 'name image').lean();

    if (!product) {
      throw new NotFoundError('Product not found');
    }

    logger.info(`Product updated: ${product.name}`);
    res.json(createSuccessResponse(product));
  } catch (error) {
    next(error);
  }
};

// Delete product
export const remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      throw new NotFoundError('Product not found');
    }

    logger.info(`Product deleted: ${product.name}`);
    res.json(createSuccessResponse({ message: 'Product deleted successfully' }));
  } catch (error) {
    next(error);
  }
};
