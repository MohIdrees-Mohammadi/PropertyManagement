import express from 'express';
const router = express.Router();
import {
    createTenant,
    getTenants,
    endContract
} from '../controllers/tenantController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.route('/')
    .post(protect, authorize('Admin'), createTenant)
    .get(protect, getTenants);

router.put('/end-contract/:id', protect, authorize('Admin'), endContract);

export default router;
