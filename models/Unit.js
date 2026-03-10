import mongoose from 'mongoose';

const unitSchema = new mongoose.Schema({
    unitNumber: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ["Residential", "Commercial"]
    },
    rentAmount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ["Vacant", "Occupied"],
        default: "Vacant"
    },
    Rooms: String,
    Kitchen: String,
    Washrooms: String,
    Area: String,
    ElectricityMeterId: String,
    property: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property',
        required: true
    }
});

export default mongoose.model('Unit', unitSchema);
