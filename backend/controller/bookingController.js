const Booking = require("../models/booking");
const Chamber = require("../models/chamber");
const createBooking = async (req, res) => {
    try{
        const {
            trader,
            chamber,
            quantity,
            startDate,
            endDate
        } = req.body;
        if(!trader || !chamber || !quantity || !startDate || !endDate){
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }
        if(quantity <= 0){
            return res.status(400).json({
                success: false,
                message: "Quantity must be greater than zero"
            });
        }
        const selectedChamber = await Chamber.findById(chamber);
        if(!selectedChamber){
            return res.status(404).json({
                success: false,
                message: "Chamber not found"
            });
        }
        if(selectedChamber.status !== "Available"){
            return res.status(400).json({
                success: false,
                message: "Chamber is not available"
            });
        }
        if(quantity > selectedChamber.availableCapacity){
            return res.status(400).json({
                success: false,
                message: "Insufficient chamber capacity"
            });
        }
        const bookingStart = new Date(startDate);
        const bookingEnd = new Date(endDate);
        if(isNaN(bookingStart.getTime())||isNaN(bookingEnd.getTime())||bookingEnd <= bookingStart){
            return res.status(400).json({
                success: false,
                message: "Invalid booking dates"
            });
        }
        const booking = new Booking({
            trader,
            chamber,
            quantity,
            startDate: bookingStart,
            endDate: bookingEnd,
            status: "Pending"
        });
        await booking.save();
        res.status(201).json({
            success: true,
            message: "Booking request created successfully",
            data: booking
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const getMyBookings = async (req, res)=>{
    try{
        const { trader } = req.params;
        const bookings = await Booking.find({ trader })
            .populate("chamber");
        res.status(200).json({
            success: true,
            message: "Your bookings fetched successfully",
            data: bookings
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const getAllBookings = async (req, res) => {
    try{
        const bookings = await Booking.find()
            .populate("trader", "name email")
            .populate("chamber");
        res.status(200).json({
            success: true,
            message: "All bookings fetched successfully",
            data: bookings
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;
        if(!["Approved", "Rejected"].includes(status)){
            return res.status(400).json({
                success: false,
                message: "Invalid booking status"
            });
        }
        const booking = await Booking.findById(id);
        if(!booking){
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }
        if(booking.status !== "Pending"){
            return res.status(400).json({
                success: false,
                message: "Booking is already processed"
            });
        }
        if(status === "Approved"){
            const chamber = await Chamber.findOneAndUpdate(
                {
                    _id: booking.chamber,
                    availableCapacity: { $gte: booking.quantity }
                },
                {
                    $inc:{
                        availableCapacity: -booking.quantity
                    }
                },
                {new: true}
            );
            if(!chamber){
                return res.status(400).json({
                    success: false,
                    message: "Insufficient available capacity"
                });
            }
        }
        booking.status = status;
        await booking.save();
        res.status(200).json({
            success: true,
            message: `Booking ${status.toLowerCase()} successfully`,
            data: booking
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
module.exports = {createBooking,getMyBookings, getAllBookings, updateBookingStatus};