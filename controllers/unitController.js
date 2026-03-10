import Unit from '../models/Unit.js';
import Property from '../models/Property.js';

// @desc    Create a short unit under a property
// @route   POST /api/units/:propertyId
// @access  Private/Admin
export const createUnit = async (req, res) => {
    try {
        const propertyId = req.params.propertyId;

        // Create the unit
        const unit = await Unit.create({
            ...req.body,
            property: propertyId
        });

        // Add unit to property
        await Property.findByIdAndUpdate(
            propertyId,
            { $push: { units: unit._id } }
        );

        res.status(201).json(unit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all units for a property
// @route   GET /api/units/property/:propertyId
// @access  Private
export const getUnitsByProperty = async (req, res) => {
    try {
        const units = await Unit.find({ property: req.params.propertyId });
        res.status(200).json(units);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single unit
// @route   GET /api/units/:id
// @access  Private
export const getUnitById = async (req, res) => {
    try {
        const unit = await Unit.findById(req.params.id).populate('property', 'name address');
        if (!unit) {
            return res.status(404).json({ message: 'Unit not found' });
        }
        res.status(200).json(unit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update unit
// @route   PUT /api/units/:id
// @access  Private/Admin
export const updateUnit = async (req, res) => {
    try {
        const unit = await Unit.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!unit) {
            return res.status(404).json({ message: 'Unit not found' });
        }
        res.status(200).json(unit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a unit
// @route   DELETE /api/units/:id
// @access  Private/Admin
export const deleteUnit = async (req, res) => {
    try {
        const unit = await Unit.findById(req.params.id);
        if (!unit) {
            return res.status(404).json({ message: 'Unit not found' });
        }

        const propId = unit.property;
        await unit.deleteOne();

        // Remove from property
        await Property.findByIdAndUpdate(
            propId,
            { $pull: { units: unit._id } }
        );

        res.status(200).json({ message: 'Unit removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
