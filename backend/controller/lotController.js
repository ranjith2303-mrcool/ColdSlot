const Lot = require("../models/lot");
const Booking = require("../models/booking");
const Chamber = require("../models/chamber");
const createLot = async (req, res) => {
    try{
        const {booking,chamber,productName,quantity,storageStartDate}=req.body;
        if(!booking||!chamber||!productName||!quantity||!storageStartDate){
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
        const existingBooking = await Booking.findById(booking);
        if(!existingBooking){
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }
        if(existingBooking.status !== "Approved"){
            return res.status(400).json({
                success: false,
                message: "Booking is not approved"
            });
        }
        if (existingBooking.chamber.toString() !== chamber) {
            return res.status(400).json({
                success: false,
                message: "Chamber does not match booking"
            });
        }
        if(existingBooking.trader.toString() !== req.user.id){
            return res.status(403).json({
                success: false,
                message: "You cannot create a lot for this booking"
            });
        }
        const existingLotQuantity = await Lot.aggregate([
            { $match: { booking: existingBooking._id } },
            { $group: { _id: null, total: { $sum: "$quantity" } } }
        ]);
        const alreadyStored = existingLotQuantity[0]?.total || 0;
        const remainingQuantity = existingBooking.quantity - alreadyStored;
        if(quantity>remainingQuantity){
            return res.status(400).json({
                success: false,
                message: "Quantity exceeds remaining booking amount"
            });
        }
        const startDate = new Date(storageStartDate);
        if(isNaN(startDate.getTime())){
            return res.status(400).json({
                success: false,
                message: "Invalid storage start date"
            });
        }
        const selectedChamber = await Chamber.findById(chamber);
        if(!selectedChamber){
            return res.status(404).json({
                success: false,
                message: "Chamber not found"
            });
        }
        const lot = new Lot({
            trader: req.user.id,
            booking,
            chamber,
            productName,
            quantity,
            storageStartDate: startDate,
            ratePerUnitPerDay: selectedChamber.ratePerUnitPerDay,
            status: "Stored"
        });
        await lot.save();
        res.status(201).json({
            success: true,
            message: "Lot created successfully",
            data: lot
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const getAllLots = async (req, res) => {
    try {
        const lots = await Lot.find()
            .populate("trader", "name email")
            .populate("chamber")
            .populate("booking");
        res.status(200).json({
            success: true,
            message: "Lots fetched successfully",
            data: lots
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const getMyLots = async(req, res)=>{
    try {
        const lots = await Lot.find({
            trader: req.user.id
        })
            .populate("chamber")
            .populate("booking");
        res.status(200).json({
            success: true,
            message: "Your lots fetched successfully",
            data: lots
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const getLotById = async (req, res) => {
    try {
        const lot = await Lot.findById(req.params.id)
            .populate("trader", "name email")
            .populate("chamber")
            .populate("booking");
        if(!lot){
            return res.status(404).json({
                success: false,
                message: "Lot not found"
            });
        }
        res.status(200).json({
            success: true,
            message: "Lot fetched successfully",
            data: lot
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const updateLot = async (req, res) => {
    try {
        const { productName } = req.body;
        const lot = await Lot.findById(req.params.id);
        if(!lot){
            return res.status(404).json({
                success: false,
                message: "Lot not found"
            });
        }
        if(lot.trader.toString() !== req.user.id){
            return res.status(403).json({
                success: false,
                message: "You cannot update this lot"
            });
        }
        if (lot.status !== "Stored") {
            return res.status(400).json({
                success: false,
                message: "Only stored lots can be updated"
            });
        }
        if(productName !== undefined){
            lot.productName = productName;
        }
        await lot.save();
        res.status(200).json({
            success: true,
            message: "Lot updated successfully",
            data: lot
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
module.exports = {
    createLot,
    getAllLots,
    getMyLots,
    getLotById,
    updateLot
};