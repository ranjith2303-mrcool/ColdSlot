const Billing = require("../models/billing");
const Lot = require("../models/lot");
const generateBill = async (req, res) => {
    try{
        const { lotId, quantity, withdrawalDate } = req.body;
        if (!lotId || !quantity || !withdrawalDate){
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }
        const lot = await Lot.findById(lotId);
        if(!lot){
            return res.status(404).json({
                success: false,
                message: "Lot not found"
            });
        }
        if(quantity <= 0 || quantity > lot.quantity){
            return res.status(400).json({
                success: false,
                message: "Invalid withdrawal quantity"
            });
        }
        const startDate = new Date(lot.storageStartDate);
        const endDate = new Date(withdrawalDate);
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || endDate < startDate) {
            return res.status(400).json({
                success: false,
                message: "Invalid billing dates"
            });
        }
        const timeDifference = endDate - startDate;
        const days = Math.max(1,Math.ceil(timeDifference / (1000 * 60 * 60 * 24)));
        const rate = lot.ratePerUnitPerDay;
        const amount = quantity * rate * days;
        const bill = new Billing({
            trader: lot.trader,
            lot: lot._id,
            quantity: quantity,
            storageDays: days,
            ratePerUnitPerDay: rate,
            totalAmount: amount,
            billingDate: endDate,
            status: "Pending"
        });
        await bill.save();
        res.status(201).json({
            success: true,
            message: "Bill generated successfully",
            data: bill
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const getMyBills = async(req, res)=>{
    try {
        const bills = await Billing.find({
            trader: req.user.id
        }).populate("lot");
        res.status(200).json({
            success: true,
            message: "Bills fetched successfully",
            data: bills
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const getAllBills = async (req, res) => {
    try{
        const bills = await Billing.find()
            .populate("trader", "name email")
            .populate("lot");
        res.status(200).json({
            success: true,
            message: "All bills fetched successfully",
            data: bills
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
module.exports ={generateBill, getMyBills, getAllBills};