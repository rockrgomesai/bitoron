/**
 * Product Routes
 */

import { Router } from 'express';
import { getAll, getById, create, update, remove } from './product.controller';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/auth';
import {
  createProductSchema,
  updateProductSchema,
  listProductSchema,
} from './product.schema';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /api/products - List all
router.get('/', validate(listProductSchema), getAll);

// GET /api/products/:id - Get by ID
router.get('/:id', getById);

// POST /api/products - Create
router.post('/', validate(createProductSchema), create);

// PUT /api/products/:id - Update
router.put('/:id', validate(updateProductSchema), update);

// DELETE /api/products/:id - Delete
router.delete('/:id', remove);

export default router;
