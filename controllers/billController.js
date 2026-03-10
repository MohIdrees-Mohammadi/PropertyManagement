import UtilityBill from '../models/UtilityBill.js';

// @desc    Create a new utility bill
// @route   POST /api/bills
// @access  Private/Accountant/Admin
export const createBill = async (req, res) => {
    try {
        const { unit, property, tenant, month, year, electricity, water, security, maintenance } = req.body;

        const bill = await UtilityBill.create({
            unit,
            property,
            tenant,
            month,
            year,
            electricity,
            water,
            security,
            maintenance
        }); // Total and rentAmount are handled in the pre-save hook

        res.status(201).json(bill);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all bills
// @route   GET /api/bills
// @access  Private/Accountant/Admin
export const getBills = async (req, res) => {
    try {
        const bills = await UtilityBill.find().populate('unit property tenant');
        res.status(200).json(bills);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update bill payment
// @route   PUT /api/bills/:id/pay
// @access  Private/Accountant/Admin
export const payBill = async (req, res) => {
    try {
        const { amountPaid, paymentDate } = req.body;
        const bill = await UtilityBill.findById(req.params.id);

        if (!bill) {
            return res.status(404).json({ message: 'Bill not found' });
        }

        bill.amountPaid += amountPaid;
        if (paymentDate) {
            bill.paymentDate = paymentDate;
        }

        // Saving triggers pre-save hook which recalculates remainingAmount and paid status
        await bill.save();

        res.status(200).json(bill);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a bill
// @route   PUT /api/bills/:id
// @access  Private/Accountant/Admin
export const updateBill = async (req, res) => {
    try {
        const { electricity, water, security, maintenance } = req.body;
        const bill = await UtilityBill.findById(req.params.id);

        if (!bill) {
            return res.status(404).json({ message: 'Bill not found' });
        }

        bill.electricity = electricity ?? bill.electricity;
        bill.water = water ?? bill.water;
        bill.security = security ?? bill.security;
        bill.maintenance = maintenance ?? bill.maintenance;

        // Save triggers hook to recalculate totals
        await bill.save();

        res.status(200).json(bill);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a bill
// @route   DELETE /api/bills/:id
// @access  Private/Accountant/Admin
export const deleteBill = async (req, res) => {
    try {
        const bill = await UtilityBill.findById(req.params.id);

        if (!bill) {
            return res.status(404).json({ message: 'Bill not found' });
        }

        await UtilityBill.deleteOne({ _id: bill._id });

        res.status(200).json({ message: 'Bill removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// @desc    Get finance report
// @route   GET /api/bills/report/finance
// @access  Private/Accountant/Admin
export const getFinanceReport = async (req, res) => {
    try {
        const stats = await UtilityBill.aggregate([
            {
                $group: {
                    _id: null,
                    totalIncome: { $sum: '$amountPaid' },
                    totalUnpaid: { $sum: '$remainingAmount' },
                    totalBills: { $count: {} }
                }
            }
        ]);

        const monthlyStats = await UtilityBill.aggregate([
            {
                $group: {
                    _id: { year: '$year', month: '$month' },
                    income: { $sum: '$amountPaid' },
                    unpaid: { $sum: '$remainingAmount' }
                }
            },
            { $sort: { '_id.year': -1, '_id.month': -1 } }
        ]);

        res.status(200).json({
            overall: stats[0] || { totalIncome: 0, totalUnpaid: 0, totalBills: 0 },
            monthly: monthlyStats
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
