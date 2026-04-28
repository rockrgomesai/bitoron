import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import adminRoutes from '../modules/admin/admin.routes';
import orgUnitRoutes from '../modules/orgUnit/orgUnit.routes';
import inventoryRoutes from '../modules/inventory/inventory.routes';
import officeRoutes from '../modules/office/office.routes';
import designationRoutes from '../modules/designation/designation.routes';
import productCategoryRoutes from '../modules/productCategory/productCategory.routes';
import productRoutes from '../modules/product/product.routes';

const router = Router();

// Auth routes
router.use('/auth', authRoutes);

// Admin routes  
router.use('/admin', adminRoutes);

// OrgUnit & Officer routes
router.use('/', orgUnitRoutes);

// Office routes
router.use('/offices', officeRoutes);

// Designation routes
router.use('/designations', designationRoutes);

// Product Category routes
router.use('/product-categories', productCategoryRoutes);

// Product routes
router.use('/products', productRoutes);

// Inventory routes (demand notes, issue notes, stock ledger)
router.use('/', inventoryRoutes);

export default router;
