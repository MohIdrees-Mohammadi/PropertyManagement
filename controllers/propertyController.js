import Property from '../models/Property.js';

// @desc    Create a new property
// @route   POST /api/properties
// @access  Private/Admin
export const createProperty = async (req, res) => {
    try {
        const { name, address, totalUnits, type } = req.body;

        const property = await Property.create({
            name,
            address,
            totalUnits,
            type
        });

        res.status(201).json(property);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all properties
// @route   GET /api/properties
// @access  Private
export const getProperties = async (req, res) => {
    try {
        const properties = await Property.find().populate('units');
        res.status(200).json(properties);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get property by ID
// @route   GET /api/properties/:id
// @access  Private
export const getPropertyById = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id).populate('units');
        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }
        res.status(200).json(property);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a property
// @route   PUT /api/properties/:id
// @access  Private/Admin
export const updateProperty = async (req, res) => {
    try {
        const property = await Property.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }
        res.status(200).json(property);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a property
// @route   DELETE /api/properties/:id
// @access  Private/Admin
export const deleteProperty = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);
        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }

        // We would optionally delete all related units here as well.
        await property.deleteOne();
        res.status(200).json({ message: 'Property removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
