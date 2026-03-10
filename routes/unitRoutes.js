import express from 'express';
const router = express.Router();
import {
    createUnit,
    getUnitsByProperty,
    getUnitById,
    updateUnit,
    deleteUnit
} from '../controllers/unitController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.route('/property/:propertyId')
    .post(protect, authorize('Admin'), createUnit)
    .get(protect, getUnitsByProperty);

router.route('/:id')
    .get(protect, getUnitById)
    .put(protect, authorize('Admin'), updateUnit)
    .delete(protect, authorize('Admin'), deleteUnit);

export default router;
