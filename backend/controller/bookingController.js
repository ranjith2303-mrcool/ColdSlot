const Booking = require("../models/booking");
const Chamber = require("../models/chamber");

const RESERVED_STATUSES = ["Approved", "Confirmed", "Active"];
const RELEASE_STATUSES = ["Rejected", "Completed", "Cancelled"];

const syncChamberStatus = async (chamber) => {
    if (!chamber || chamber.status === "Maintenance") return;
    chamber.status = chamber.availableCapacity <= 0 ? "Full" : "Available";
    await chamber.save();
};

const createBooking = async (req, res) => {
    try {
        const {
            trader,
            chamber,
            quantity,
            weight = 0,
            startDate,
            endDate,
            notes = ""
        } = req.body;

        const isAdminOrOperator = ["admin", "operator"].includes(req.user.role);
        const bookingTrader = isAdminOrOperator && trader ? trader : req.user.id;

        if (!bookingTrader || !chamber || !quantity || !startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: "Chamber, quantity, start date, and end date are required"
            });
        }

        if (Number(quantity) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be greater than zero"
            });
        }

        if (Number(weight) < 0) {
            return res.status(400).json({
                success: false,
                message: "Weight cannot be negative"
            });
        }

        const selectedChamber = await Chamber.findById(chamber);
        if (!selectedChamber) {
            return res.status(404).json({
                success: false,
                message: "Chamber not found"
            });
        }

        if (selectedChamber.status !== "Available") {
            return res.status(400).json({
                success: false,
                message: `Chamber is currently ${selectedChamber.status}`
            });
        }

        if (Number(quantity) > selectedChamber.availableCapacity) {
            return res.status(400).json({
                success: false,
                message: `Insufficient chamber capacity. Available: ${selectedChamber.availableCapacity}`
            });
        }

        const bookingStart = new Date(startDate);
        const bookingEnd = new Date(endDate);
        if (
            isNaN(bookingStart.getTime()) ||
            isNaN(bookingEnd.getTime()) ||
            bookingEnd <= bookingStart
        ) {
            return res.status(400).json({
                success: false,
                message: "End date must be after start date"
            });
        }

        const booking = new Booking({
            trader: bookingTrader,
            chamber,
            quantity: Number(quantity),
            weight: Number(weight) || 0,
            startDate: bookingStart,
            endDate: bookingEnd,
            notes: String(notes).trim(),
            status: "Pending"
        });

        await booking.save();
        const populated = await Booking.findById(booking._id)
            .populate("trader", "name email role")
            .populate("chamber");

        res.status(201).json({
            success: true,
            message: "Booking request created successfully",
            data: populated
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getMyBookings = async (req, res) => {
    try {
        const targetTraderId = req.params.traderId || req.user.id.toString();
        if (
            !["admin", "operator"].includes(req.user.role) &&
            targetTraderId !== req.user.id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You can only view your own bookings."
            });
        }

        const bookings = await Booking.find({ trader: targetTraderId })
            .populate("chamber")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Your bookings fetched successfully",
            data: bookings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getAllBookings = async (req, res) => {
    try {
        const { status = "", page = 1, limit = 50 } = req.query;
        const filter = {};
        if (status) {
            filter.status = status;
        }

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
        const skip = (pageNum - 1) * limitNum;

        const [bookings, total] = await Promise.all([
            Booking.find(filter)
                .populate("trader", "name email role")
                .populate("chamber")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum),
            Booking.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            message: "All bookings fetched successfully",
            data: bookings,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum) || 1
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getBookingById = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate("trader", "name email role")
            .populate("chamber");

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (
            !["admin", "operator"].includes(req.user.role) &&
            booking.trader._id.toString() !== req.user.id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        res.status(200).json({
            success: true,
            message: "Booking fetched successfully",
            data: booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        const isAdminOrOperator = ["admin", "operator"].includes(req.user.role);
        const isOwner = booking.trader.toString() === req.user.id.toString();

        if (!isAdminOrOperator && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        if (!isAdminOrOperator && booking.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending bookings can be edited"
            });
        }

        const { chamber, quantity, weight, startDate, endDate, notes } = req.body;

        const targetChamberId = chamber || booking.chamber.toString();
        const targetQuantity = quantity !== undefined ? Number(quantity) : booking.quantity;

        if (targetQuantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be greater than zero"
            });
        }

        const selectedChamber = await Chamber.findById(targetChamberId);
        if (!selectedChamber) {
            return res.status(404).json({
                success: false,
                message: "Chamber not found"
            });
        }

        if (booking.status === "Pending") {
            if (selectedChamber.status !== "Available") {
                return res.status(400).json({
                    success: false,
                    message: `Chamber is currently ${selectedChamber.status}`
                });
            }
            if (targetQuantity > selectedChamber.availableCapacity) {
                return res.status(400).json({
                    success: false,
                    message: "Insufficient chamber capacity"
                });
            }
        }

        const newStart = startDate ? new Date(startDate) : booking.startDate;
        const newEnd = endDate ? new Date(endDate) : booking.endDate;
        if (isNaN(newStart.getTime()) || isNaN(newEnd.getTime()) || newEnd <= newStart) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking dates"
            });
        }

        booking.chamber = targetChamberId;
        booking.quantity = targetQuantity;
        if (weight !== undefined) booking.weight = Number(weight) || 0;
        booking.startDate = newStart;
        booking.endDate = newEnd;
        if (notes !== undefined) booking.notes = String(notes).trim();

        await booking.save();
        const populated = await Booking.findById(booking._id)
            .populate("trader", "name email role")
            .populate("chamber");

        res.status(200).json({
            success: true,
            message: "Booking updated successfully",
            data: populated
        });
    } catch (error) {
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
        const allowedStatuses = [
            "Approved",
            "Confirmed",
            "Active",
            "Rejected",
            "Completed",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking status"
            });
        }

        const booking = await Booking.findById(id);
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        const isAdminOrOperator = ["admin", "operator"].includes(req.user.role);
        const isOwner = booking.trader.toString() === req.user.id.toString();

        if (!isAdminOrOperator) {
            if (!isOwner || status !== "Cancelled") {
                return res.status(403).json({
                    success: false,
                    message: "You can only cancel your own booking"
                });
            }
            if (!["Pending", "Approved", "Confirmed"].includes(booking.status)) {
                return res.status(400).json({
                    success: false,
                    message: "This booking can no longer be cancelled"
                });
            }
        }

        if (booking.status === status) {
            return res.status(400).json({
                success: false,
                message: `Booking is already ${status}`
            });
        }

        if (RELEASE_STATUSES.includes(booking.status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change status of a ${booking.status.toLowerCase()} booking`
            });
        }

        // Transition from Pending -> Reserved (Approved / Confirmed / Active): deduct capacity
        if (booking.status === "Pending" && RESERVED_STATUSES.includes(status)) {
            const chamber = await Chamber.findOneAndUpdate(
                {
                    _id: booking.chamber,
                    status: "Available",
                    availableCapacity: { $gte: booking.quantity }
                },
                {
                    $inc: { availableCapacity: -booking.quantity }
                },
                { new: true }
            );

            if (!chamber) {
                return res.status(400).json({
                    success: false,
                    message: "Chamber is unavailable or has insufficient capacity"
                });
            }
            await syncChamberStatus(chamber);
        }

        // Transition from Reserved -> Release (Completed / Cancelled / Rejected): restore capacity
        if (RESERVED_STATUSES.includes(booking.status) && RELEASE_STATUSES.includes(status)) {
            const chamber = await Chamber.findByIdAndUpdate(
                booking.chamber,
                { $inc: { availableCapacity: booking.quantity } },
                { new: true }
            );
            if (chamber) {
                if (chamber.availableCapacity > chamber.capacity) {
                    chamber.availableCapacity = chamber.capacity;
                }
                await syncChamberStatus(chamber);
            }
        }

        booking.status = status;
        await booking.save();

        const populated = await Booking.findById(booking._id)
            .populate("trader", "name email role")
            .populate("chamber");

        res.status(200).json({
            success: true,
            message: `Booking ${status.toLowerCase()} successfully`,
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
    createBooking,
    getMyBookings,
    getAllBookings,
    getBookingById,
    updateBooking,
    updateBookingStatus
};
