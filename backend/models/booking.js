const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        trader: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        chamber: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Chamber",
            required: true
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
        startDate: {
            type: Date,
            required: true
        },
        endDate: {
            type: Date,
            required: true
        },
        notes: {
            type: String,
            default: "",
            trim: true
        },
        status: {
            type: String,
            enum: [
                "Pending",
                "Approved",
                "Confirmed",
                "Active",
                "Rejected",
                "Completed",
                "Cancelled"
            ],
            default: "Pending"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
