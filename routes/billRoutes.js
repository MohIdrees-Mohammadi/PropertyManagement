import express from 'express';
const router = express.Router();
import {
    createBill,
    getBills,
    payBill,
    updateBill,
    deleteBill,
    getFinanceReport
} from '../controllers/billController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.route('/')
    .post(protect, authorize('Admin', 'Accountant'), createBill)
    .get(protect, authorize('Admin', 'Accountant'), getBills);

router.get('/report/finance', protect, authorize('Admin', 'Accountant'), getFinanceReport);

router.route('/:id')
    .put(protect, authorize('Admin', 'Accountant'), updateBill)
    .delete(protect, authorize('Admin', 'Accountant'), deleteBill);




router.put('/:id/pay', protect, authorize('Admin', 'Accountant'), payBill);

export default router;
