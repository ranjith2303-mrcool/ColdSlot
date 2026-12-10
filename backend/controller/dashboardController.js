const User = require("../models/user");
const Chamber = require("../models/chamber");
const Booking = require("../models/booking");
const Lot = require("../models/lot");
const Billing = require("../models/billing");

const getAdminDashboard = async (req, res) => {
    try {
        const [
            totalUsers,
            totalChambers,
            availableChambers,
            totalBookings,
            activeBookings,
            pendingBookings,
            totalLots,
            revenueAgg,
            pendingRevenueAgg,
            recentBookings,
            chambers
        ] = await Promise.all([
            User.countDocuments(),
            Chamber.countDocuments(),
            Chamber.countDocuments({ status: "Available" }),
            Booking.countDocuments(),
            Booking.countDocuments({ status: { $in: ["Approved", "Confirmed", "Active"] } }),
            Booking.countDocuments({ status: "Pending" }),
            Lot.countDocuments(),
            Billing.aggregate([
                { $match: { status: "Paid" } },
                { $group: { _id: null, total: { $sum: "$totalAmount" } } }
            ]),
            Billing.aggregate([
                { $match: { status: { $in: ["Pending", "Overdue"] } } },
                { $group: { _id: null, total: { $sum: "$totalAmount" } } }
            ]),
            Booking.find()
                .populate("trader", "name email role")
                .populate("chamber", "chamberName chamberNumber zoneType")
                .sort({ createdAt: -1 })
                .limit(5),
            Chamber.find().sort({ chamberName: 1 })
        ]);

        res.status(200).json({
            success: true,
            data: {
                stats: {
                    totalUsers,
                    totalChambers,
                    availableChambers,
                    totalBookings,
                    activeBookings,
                    pendingBookings,
                    totalLots,
                    revenue: revenueAgg[0]?.total || 0,
                    pendingRevenue: pendingRevenueAgg[0]?.total || 0
                },
                recentBookings,
                chambers
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getUserDashboard = async (req, res) => {
    try {
        const userId = req.user.id;
        const [
            profile,
            myBookings,
            activeBookings,
            pendingBookings,
            myLotsCount,
            storedLots,
            myLotsList,
            myBills,
            recentBookings,
            availableChambers
        ] = await Promise.all([
            User.findById(userId).select("-password"),
            Booking.countDocuments({ trader: userId }),
            Booking.countDocuments({
                trader: userId,
                status: { $in: ["Approved", "Confirmed", "Active"] }
            }),
            Booking.countDocuments({ trader: userId, status: "Pending" }),
            Lot.countDocuments({ trader: userId }),
            Lot.countDocuments({ trader: userId, status: "Stored" }),
            Lot.find({ trader: userId })
                .populate("chamber", "chamberName zoneType temperature")
                .sort({ createdAt: -1 })
                .limit(6),
            Billing.find({ trader: userId })
                .populate("lot", "productName quantity")
                .sort({ createdAt: -1 }),
            Booking.find({ trader: userId })
                .populate("chamber", "chamberName chamberNumber zoneType temperature ratePerUnitPerDay")
                .sort({ createdAt: -1 })
                .limit(5),
            Chamber.find({ status: "Available", availableCapacity: { $gt: 0 } })
                .sort({ availableCapacity: -1 })
                .limit(4)
        ]);

        const pendingBills = myBills.filter((b) => ["Pending", "Overdue"].includes(b.status));
        const paidBills = myBills.filter((b) => b.status === "Paid");

        const pendingBillsAmount = pendingBills.reduce((sum, b) => sum + b.totalAmount, 0);
        const totalPaidAmount = paidBills.reduce((sum, b) => sum + b.totalAmount, 0);
        const totalStoredUnits = myLotsList
            .filter((l) => l.status === "Stored")
            .reduce((sum, l) => sum + l.quantity, 0);
        const totalStoredWeight = myLotsList
            .filter((l) => l.status === "Stored")
            .reduce((sum, l) => sum + (l.weight || 0), 0);

        res.status(200).json({
            success: true,
            data: {
                stats: {
                    myBookings,
                    activeBookings,
                    pendingBookings,
                    myLots: myLotsCount,
                    storedLots,
                    totalStoredUnits,
                    totalStoredWeight,
                    pendingBillsCount: pendingBills.length,
                    pendingBillsAmount,
                    totalPaidAmount
                },
                profile,
                recentBookings,
                myLots: myLotsList,
                availableChambers,
                paymentHistory: myBills.slice(0, 6)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { getAdminDashboard, getUserDashboard };
