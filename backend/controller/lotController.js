const Lot = require("../models/lot");
const Booking = require("../models/booking");
const Chamber = require("../models/chamber");
const Billing = require("../models/billing");

const createLot = async (req, res) => {
    try {
        const {
            booking,
            chamber,
            productName,
            quantity,
            weight = 0,
            storageStartDate,
            expiryDate
        } = req.body;

        if (!booking || !productName || !quantity || !storageStartDate) {
            return res.status(400).json({
                success: false,
                message: "Booking, product name, quantity, and storage start date are required"
            });
        }

        if (Number(quantity) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be greater than zero"
            });
        }

        const existingBooking = await Booking.findById(booking);
        if (!existingBooking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (!["Approved", "Confirmed", "Active"].includes(existingBooking.status)) {
            return res.status(400).json({
                success: false,
                message: "Lots can only be created for Approved, Confirmed, or Active bookings"
            });
        }

        const chamberId = chamber || existingBooking.chamber.toString();
        if (existingBooking.chamber.toString() !== chamberId) {
            return res.status(400).json({
                success: false,
                message: "Chamber does not match booking"
            });
        }

        const isAdminOrOperator = ["admin", "operator"].includes(req.user.role);
        if (!isAdminOrOperator && existingBooking.trader.toString() !== req.user.id.toString()) {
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

        if (Number(quantity) > remainingQuantity) {
            return res.status(400).json({
                success: false,
                message: `Quantity exceeds remaining booking capacity (${remainingQuantity})`
            });
        }

        const startDate = new Date(storageStartDate);
        if (isNaN(startDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid storage start date"
            });
        }

        let parsedExpiry;
        if (expiryDate) {
            parsedExpiry = new Date(expiryDate);
            if (isNaN(parsedExpiry.getTime()) || parsedExpiry <= startDate) {
                return res.status(400).json({
                    success: false,
                    message: "Expiry date must be after storage start date"
                });
            }
        }

        const selectedChamber = await Chamber.findById(chamberId);
        if (!selectedChamber) {
            return res.status(404).json({
                success: false,
                message: "Chamber not found"
            });
        }

        const lot = new Lot({
            trader: existingBooking.trader,
            booking,
            chamber: chamberId,
            productName: String(productName).trim(),
            quantity: Number(quantity),
            weight: Number(weight) || 0,
            storageStartDate: startDate,
            expiryDate: parsedExpiry,
            ratePerUnitPerDay: selectedChamber.ratePerUnitPerDay,
            status: "Stored"
        });

        await lot.save();
        const populated = await Lot.findById(lot._id)
            .populate("trader", "name email")
            .populate("chamber")
            .populate("booking");

        res.status(201).json({
            success: true,
            message: "Lot created successfully",
            data: populated
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getAllLots = async (req, res) => {
    try {
        const { status = "", q = "" } = req.query;
        const filter = {};
        if (status) filter.status = status;
        if (q.trim()) filter.productName = new RegExp(q.trim(), "i");

        const lots = await Lot.find(filter)
            .populate("trader", "name email")
            .populate("chamber")
            .populate("booking")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Lots fetched successfully",
            data: lots
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getMyLots = async (req, res) => {
    try {
        const lots = await Lot.find({ trader: req.user.id })
            .populate("chamber")
            .populate("booking")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Your lots fetched successfully",
            data: lots
        });
    } catch (error) {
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

        if (!lot) {
            return res.status(404).json({
                success: false,
                message: "Lot not found"
            });
        }

        if (
            !["admin", "operator"].includes(req.user.role) &&
            lot.trader._id.toString() !== req.user.id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        res.status(200).json({
            success: true,
            message: "Lot fetched successfully",
            data: lot
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateLot = async (req, res) => {
    try {
        const { productName, weight, expiryDate, status } = req.body;
        const lot = await Lot.findById(req.params.id);

        if (!lot) {
            return res.status(404).json({
                success: false,
                message: "Lot not found"
            });
        }

        const isAdminOrOperator = ["admin", "operator"].includes(req.user.role);
        const isOwner = lot.trader.toString() === req.user.id.toString();

        if (!isAdminOrOperator && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "You cannot update this lot"
            });
        }

        if (!isAdminOrOperator && lot.status !== "Stored") {
            return res.status(400).json({
                success: false,
                message: "Only stored lots can be updated"
            });
        }

        if (productName !== undefined) lot.productName = String(productName).trim();
        if (weight !== undefined) lot.weight = Number(weight) || 0;
        if (expiryDate !== undefined) {
            if (!expiryDate) {
                lot.expiryDate = undefined;
            } else {
                const parsed = new Date(expiryDate);
                if (isNaN(parsed.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid expiry date"
                    });
                }
                lot.expiryDate = parsed;
            }
        }

        if (status !== undefined && isAdminOrOperator) {
            if (!["Stored", "Partially Withdrawn", "Withdrawn", "Expired"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid lot status"
                });
            }
            lot.status = status;
        }

        await lot.save();
        const populated = await Lot.findById(lot._id)
            .populate("trader", "name email")
            .populate("chamber")
            .populate("booking");

        res.status(200).json({
            success: true,
            message: "Lot updated successfully",
            data: populated
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const deleteLot = async (req, res) => {
    try {
        const lot = await Lot.findById(req.params.id);
        if (!lot) {
            return res.status(404).json({
                success: false,
                message: "Lot not found"
            });
        }

        const isAdmin = req.user.role === "admin";
        const isOwner = lot.trader.toString() === req.user.id.toString();
        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const linkedBills = await Billing.countDocuments({ lot: lot._id });
        if (linkedBills > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete lot with associated billing records"
            });
        }

        await Lot.findByIdAndDelete(req.params.id);
        res.status(200).json({
            success: true,
            message: "Lot deleted successfully"
        });
    } catch (error) {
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
    updateLot,
    deleteLot
};
