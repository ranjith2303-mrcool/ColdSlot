const Chamber = require("../models/chamber");
const Booking = require("../models/booking");

const addChamber = async (req, res) => {
    try {
        const {
            chamberName,
            chamberNumber,
            zoneType,
            capacity,
            temperature,
            ratePerUnitPerDay,
            status = "Available"
        } = req.body;

        if (
            !chamberName ||
            !zoneType ||
            capacity == null ||
            temperature == null ||
            ratePerUnitPerDay == null
        ) {
            return res.status(400).json({
                success: false,
                message: "Chamber name, zone type, capacity, temperature, and rate are required"
            });
        }

        if (!["Chilled", "Frozen", "Deep-Freeze"].includes(zoneType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid zone type. Must be Chilled, Frozen, or Deep-Freeze"
            });
        }

        if (Number(capacity) <= 0 || Number(ratePerUnitPerDay) < 0) {
            return res.status(400).json({
                success: false,
                message: "Capacity must be greater than 0 and rate cannot be negative"
            });
        }

        if (!["Available", "Full", "Maintenance"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status"
            });
        }

        const existingChamber = await Chamber.findOne({ chamberName: chamberName.trim() });
        if (existingChamber) {
            return res.status(409).json({
                success: false,
                message: "Chamber with this name already exists"
            });
        }

        if (chamberNumber && chamberNumber.trim()) {
            const existingNumber = await Chamber.findOne({ chamberNumber: chamberNumber.trim() });
            if (existingNumber) {
                return res.status(409).json({
                    success: false,
                    message: "Chamber with this number already exists"
                });
            }
        }

        const chamberData = {
            chamberName: chamberName.trim(),
            zoneType,
            capacity: Number(capacity),
            availableCapacity: Number(capacity),
            temperature: Number(temperature),
            ratePerUnitPerDay: Number(ratePerUnitPerDay),
            status
        };

        if (chamberNumber && chamberNumber.trim()) {
            chamberData.chamberNumber = chamberNumber.trim();
        }

        const chamber = new Chamber(chamberData);
        await chamber.save();

        res.status(201).json({
            success: true,
            message: "Chamber added successfully",
            data: chamber
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getAllChambers = async (req, res) => {
    try {
        const { q = "", zoneType = "", status = "" } = req.query;
        const filter = {};

        if (q.trim()) {
            const regex = new RegExp(q.trim(), "i");
            filter.$or = [{ chamberName: regex }, { chamberNumber: regex }];
        }
        if (zoneType) {
            filter.zoneType = zoneType;
        }
        if (status) {
            filter.status = status;
        }

        const chambers = await Chamber.find(filter).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            message: "Chambers fetched successfully",
            data: chambers
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getChamberById = async (req, res) => {
    try {
        const chamber = await Chamber.findById(req.params.id);
        if (!chamber) {
            return res.status(404).json({
                success: false,
                message: "Chamber not found"
            });
        }
        res.status(200).json({
            success: true,
            message: "Chamber fetched successfully",
            data: chamber
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateChamber = async (req, res) => {
    try {
        const chamber = await Chamber.findById(req.params.id);
        if (!chamber) {
            return res.status(404).json({
                success: false,
                message: "Chamber not found"
            });
        }

        const {
            chamberName,
            chamberNumber,
            zoneType,
            capacity,
            temperature,
            ratePerUnitPerDay,
            status
        } = req.body;

        if (chamberName !== undefined) chamber.chamberName = chamberName.trim();
        if (chamberNumber !== undefined) {
            chamber.chamberNumber = chamberNumber.trim() || undefined;
        }
        if (zoneType !== undefined) {
            if (!["Chilled", "Frozen", "Deep-Freeze"].includes(zoneType)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid zone type"
                });
            }
            chamber.zoneType = zoneType;
        }
        if (capacity !== undefined) {
            const newCapacity = Number(capacity);
            const usedCapacity = chamber.capacity - chamber.availableCapacity;
            if (newCapacity < usedCapacity || newCapacity <= 0) {
                return res.status(400).json({
                    success: false,
                    message: `Capacity cannot be less than currently used capacity (${usedCapacity})`
                });
            }
            chamber.capacity = newCapacity;
            chamber.availableCapacity = newCapacity - usedCapacity;
        }
        if (temperature !== undefined) chamber.temperature = Number(temperature);
        if (ratePerUnitPerDay !== undefined) {
            if (Number(ratePerUnitPerDay) < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Rate cannot be negative"
                });
            }
            chamber.ratePerUnitPerDay = Number(ratePerUnitPerDay);
        }
        if (status !== undefined) {
            if (!["Available", "Full", "Maintenance"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid chamber status"
                });
            }
            chamber.status = status;
        } else if (chamber.status !== "Maintenance") {
            chamber.status = chamber.availableCapacity <= 0 ? "Full" : "Available";
        }

        await chamber.save();
        res.status(200).json({
            success: true,
            message: "Chamber updated successfully",
            data: chamber
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const deleteChamber = async (req, res) => {
    try {
        const chamber = await Chamber.findById(req.params.id);
        if (!chamber) {
            return res.status(404).json({
                success: false,
                message: "Chamber not found"
            });
        }
        if (chamber.availableCapacity !== chamber.capacity) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete chamber while it contains reserved or stored goods"
            });
        }

        const activeBookings = await Booking.countDocuments({
            chamber: req.params.id,
            status: { $in: ["Pending", "Approved", "Confirmed", "Active"] }
        });
        if (activeBookings > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete chamber with pending or active bookings"
            });
        }

        await Chamber.findByIdAndDelete(req.params.id);
        res.status(200).json({
            success: true,
            message: "Chamber deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    addChamber,
    getAllChambers,
    getChamberById,
    updateChamber,
    deleteChamber
};
