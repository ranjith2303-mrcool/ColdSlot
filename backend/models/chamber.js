const mongoose = require("mongoose");

const chamberSchema = new mongoose.Schema(
    {
        chamberName: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        chamberNumber: {
            type: String,
            trim: true,
            unique: true,
            sparse: true
        },
        zoneType: {
            type: String,
            required: true,
            enum: ["Chilled", "Frozen", "Deep-Freeze"]
        },
        capacity: {
            type: Number,
            required: true,
            min: 1
        },
        availableCapacity: {
            type: Number,
            required: true,
            min: 0
        },
        temperature: {
            type: Number,
            required: true
        },
        ratePerUnitPerDay: {
            type: Number,
            required: true,
            min: 0
        },
        status: {
            type: String,
            enum: ["Available", "Full", "Maintenance"],
            default: "Available"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Chamber", chamberSchema);
