const Billing = require("../models/billing");
const Lot = require("../models/lot");

const generateBill = async (req, res) => {
    try {
        const { lotId, quantity, withdrawalDate, additionalCharges = 0, notes = "" } = req.body;
        if (!lotId || !quantity || !withdrawalDate) {
            return res.status(400).json({
                success: false,
                message: "Lot, quantity, and withdrawal/billing date are required"
            });
        }

        const lot = await Lot.findById(lotId);
        if (!lot) {
            return res.status(404).json({
                success: false,
                message: "Lot not found"
            });
        }

        const isAdminOrOperator = ["admin", "operator"].includes(req.user.role);
        if (!isAdminOrOperator && lot.trader.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You cannot generate a bill for this lot."
            });
        }

        const qty = Number(quantity);
        const extra = Number(additionalCharges) || 0;

        if (qty <= 0 || qty > lot.quantity) {
            return res.status(400).json({
                success: false,
                message: `Quantity must be between 0.01 and ${lot.quantity}`
            });
        }

        if (extra < 0) {
            return res.status(400).json({
                success: false,
                message: "Additional charges cannot be negative"
            });
        }

        const startDate = new Date(lot.storageStartDate);
        const endDate = new Date(withdrawalDate);
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || endDate < startDate) {
            return res.status(400).json({
                success: false,
                message: "Billing date cannot be earlier than lot storage start date"
            });
        }

        const timeDifference = endDate - startDate;
        const days = Math.max(1, Math.ceil(timeDifference / (1000 * 60 * 60 * 24)));
        const rate = lot.ratePerUnitPerDay;
        const storageCharges = Number((qty * rate * days).toFixed(2));
        const totalAmount = Number((storageCharges + extra).toFixed(2));

        const bill = new Billing({
            trader: lot.trader,
            lot: lot._id,
            quantity: qty,
            storageDays: days,
            ratePerUnitPerDay: rate,
            storageCharges,
            additionalCharges: extra,
            totalAmount,
            billingDate: endDate,
            notes: String(notes).trim(),
            status: "Pending"
        });

        await bill.save();
        const populated = await Billing.findById(bill._id)
            .populate("trader", "name email")
            .populate("lot");

        res.status(201).json({
            success: true,
            message: "Bill generated successfully",
            data: populated
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getMyBills = async (req, res) => {
    try {
        const bills = await Billing.find({ trader: req.user.id })
            .populate("lot")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Bills fetched successfully",
            data: bills
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getAllBills = async (req, res) => {
    try {
        const { status = "" } = req.query;
        const filter = {};
        if (status) filter.status = status;

        const bills = await Billing.find(filter)
            .populate("trader", "name email")
            .populate("lot")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "All bills fetched successfully",
            data: bills
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateBillStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        if (!["Pending", "Paid", "Overdue", "Cancelled"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status"
            });
        }

        const bill = await Billing.findById(id);
        if (!bill) {
            return res.status(404).json({
                success: false,
                message: "Bill not found"
            });
        }

        bill.status = status;
        if (status === "Paid") {
            bill.paymentDate = new Date();
        }

        await bill.save();
        const populated = await Billing.findById(bill._id)
            .populate("trader", "name email")
            .populate("lot");

        res.status(200).json({
            success: true,
            message: `Bill status updated to ${status}`,
            data: populated
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    generateBill,
    getMyBills,
    getAllBills,
    updateBillStatus
};
