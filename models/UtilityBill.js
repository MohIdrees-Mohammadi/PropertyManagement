import mongoose from 'mongoose';
import Unit from './Unit.js';

const utilityBillSchema = new mongoose.Schema({
    unit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Unit',
        required: true
    },
    property: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property',
        required: true
    },
    tenant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tenant',
        required: true
    },
    month: {
        type: Number,
        required: true,
        min: 1,
        max: 12
    },
    year: {
        type: Number,
        required: true
    },
    electricity: { type: Number, default: 0 },
    water: { type: Number, default: 0 },
    security: { type: Number, default: 0 },
    maintenance: { type: Number, default: 0 },

    rentAmount: { type: Number }, // Picked from Unit

    amountPaid: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: 0 }, // Auto-calculated
    paymentDate: Date,
    total: { type: Number, default: 0 }, // Auto-calculated
    paid: {
        type: Boolean,
        default: false
    }
});

utilityBillSchema.pre('save', async function () {
    const unit = await Unit.findById(this.unit);
    if (!unit) {
        throw new Error('Unit not found');
    }

    if (!this.rentAmount) {
        this.rentAmount = unit.rentAmount;
    }

    this.total = this.rentAmount + this.electricity + this.water + this.security + this.maintenance;
    this.remainingAmount = this.total - this.amountPaid;

    if (this.remainingAmount <= 0 && this.amountPaid > 0) {
        this.paid = true;
        this.paymentDate = this.paymentDate || new Date();
    } else {
        this.paid = false;
    }
});

export default mongoose.model('UtilityBill', utilityBillSchema);
