import mongoose from 'mongoose';

const tenantSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true
    },
    phone: String,
    nationalId: String,
    unit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Unit',
        required: true
    },
    contractStart: Date,
    contractEnd: Date,
    depositAmount: Number,
    active: {
        type: Boolean,
        default: true
    }
});

export default mongoose.model('Tenant', tenantSchema);
