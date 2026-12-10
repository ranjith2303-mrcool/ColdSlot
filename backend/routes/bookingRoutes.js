const express = require("express");
const router = express.Router();
const {
    createBooking,
    getMyBookings,
    getAllBookings,
    getBookingById,
    updateBooking,
    updateBookingStatus
} = require("../controller/bookingController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.post("/", authMiddleware, createBooking);
router.get("/my-bookings", authMiddleware, getMyBookings);
router.get("/my-bookings/:traderId", authMiddleware, getMyBookings);
router.get("/", authMiddleware, roleMiddleware("admin", "operator"), getAllBookings);
router.get("/:id", authMiddleware, getBookingById);
router.put("/:id", authMiddleware, updateBooking);
router.patch("/:id/status", authMiddleware, updateBookingStatus);

module.exports = router;
