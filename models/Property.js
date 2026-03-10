import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    totalUnits: {
        type: Number,
        default: 0
    },
    type: {
        type: String,
        enum: ["Apartment", "Commercial", "Both"]
    },
    units: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Unit'
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('Property', propertySchema);
