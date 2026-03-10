import express from 'express';
const router = express.Router();
import {
    createProperty,
    getProperties,
    getPropertyById,
    updateProperty,
    deleteProperty
} from '../controllers/propertyController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.route('/')
    .post(protect, authorize('Admin'), createProperty)
    .get(protect, getProperties);

router.route('/:id')
    .get(protect, getPropertyById)
    .put(protect, authorize('Admin'), updateProperty)
    .delete(protect, authorize('Admin'), deleteProperty);

export default router;
