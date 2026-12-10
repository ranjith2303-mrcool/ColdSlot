const mongoose = require("mongoose");

const billingSchema = new mongoose.Schema(
    {
        trader: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        lot: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Lot",
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 0.01
        },
        storageDays: {
            type: Number,
            required: true,
            min: 1
        },
        ratePerUnitPerDay: {
            type: Number,
            required: true,
            min: 0
        },
        storageCharges: {
            type: Number,
            required: true,
            min: 0
        },
        additionalCharges: {
            type: Number,
            default: 0,
            min: 0
        },
        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },
        billingDate: {
            type: Date,
            default: Date.now
        },
        paymentDate: {
            type: Date
        },
        notes: {
            type: String,
            default: "",
            trim: true
        },
        status: {
            type: String,
            enum: ["Pending", "Paid", "Overdue", "Cancelled"],
            default: "Pending"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Billing", billingSchema);
