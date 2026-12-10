const mongoose = require("mongoose");

const lotSchema = new mongoose.Schema(
    {
        trader: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Booking",
            required: true
        },
        chamber: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Chamber",
            required: true
        },
        productName: {
            type: String,
            required: true,
            trim: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 0.01
        },
        weight: {
            type: Number,
            default: 0,
            min: 0
        },
        storageStartDate: {
            type: Date,
            required: true
        },
        expiryDate: {
            type: Date
        },
        ratePerUnitPerDay: {
            type: Number,
            required: true,
            min: 0
        },
        status: {
            type: String,
            enum: ["Stored", "Partially Withdrawn", "Withdrawn", "Expired"],
            default: "Stored"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Lot", lotSchema);
