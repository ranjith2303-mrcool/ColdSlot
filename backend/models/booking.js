const mongoose = require("mongoose");
const bookingSchema = new mongoose.Schema({
    trader:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    chamber:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chamber",
        required: true
    },
    quantity:{
        type: Number,
        required: true,
        min: 0.01
    },
    startDate:{
        type: Date,
        required: true
    },
    endDate:{
        type: Date,
        required: true
    },
    status:{
        type: String,
        enum: ["Pending", "Approved", "Rejected", "Completed"],
        default: "Pending"
    }},{timestamps: true});
module.exports = mongoose.model("Booking", bookingSchema);