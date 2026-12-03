const express = require("express");
const router = express.Router();
const {
    createBooking,
    getMyBookings,
    getAllBookings,
    updateBookingStatus
} = require("../controller/bookingController");
router.post("/", createBooking);
router.get("/my-bookings/:traderId", getMyBookings);
router.get("/", getAllBookings);
router.patch("/:id/status", updateBookingStatus);
module.exports = router;