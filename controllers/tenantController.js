import Tenant from '../models/Tenant.js';
import Unit from '../models/Unit.js';

// @desc    Assign tenant to a unit (Create Tenant)
// @route   POST /api/tenants
// @access  Private/Admin
export const createTenant = async (req, res) => {
    try {
        const { fullName, phone, nationalId, unit, contractStart, contractEnd, depositAmount } = req.body;

        // Check if unit exists
        const existingUnit = await Unit.findById(unit);
        if (!existingUnit) {
            return res.status(404).json({ message: 'Unit not found' });
        }

        // Check for another active tenant in this unit
        const activeTenant = await Tenant.findOne({ unit: unit, active: true });
        if (activeTenant) {
            return res.status(400).json({ message: 'Unit already has an active tenant' });
        }

        const tenant = await Tenant.create({
            fullName,
            phone,
            nationalId,
            unit,
            contractStart,
            contractEnd,
            depositAmount,
            active: true
        });

        // Mark unit as occupied
        existingUnit.status = 'Occupied';
        await existingUnit.save();

        res.status(201).json(tenant);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all tenants
// @route   GET /api/tenants
// @access  Private
export const getTenants = async (req, res) => {
    try {
        const tenants = await Tenant.find().populate('unit');
        res.status(200).json(tenants);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    End contract for a tenant
// @route   PUT /api/tenants/end-contract/:id
// @access  Private/Admin
export const endContract = async (req, res) => {
    try {
        const tenant = await Tenant.findById(req.params.id);
        if (!tenant) {
            return res.status(404).json({ message: 'Tenant not found' });
        }

        if (!tenant.active) {
            return res.status(400).json({ message: 'Contract already ended' });
        }

        tenant.active = false;
        await tenant.save();

        // Mark unit as Vacant
        const unit = await Unit.findById(tenant.unit);
        if (unit) {
            unit.status = 'Vacant';
            await unit.save();
        }

        res.status(200).json({ message: 'Contract ended successfully', tenant });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
