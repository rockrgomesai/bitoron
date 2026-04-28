/**
 * ProductCategory Routes
 */

import { Router } from 'express';
import { getAll, getById, create, update, remove } from './productCategory.controller';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/auth';
import {
  createProductCategorySchema,
  updateProductCategorySchema,
  listProductCategorySchema,
} from './productCategory.schema';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /api/product-categories - List all
router.get('/', validate(listProductCategorySchema), getAll);

// GET /api/product-categories/:id - Get by ID
router.get('/:id', getById);

// POST /api/product-categories - Create
router.post('/', validate(createProductCategorySchema), create);

// PUT /api/product-categories/:id - Update
router.put('/:id', validate(updateProductCategorySchema), update);

// DELETE /api/product-categories/:id - Delete
router.delete('/:id', remove);

export default router;
