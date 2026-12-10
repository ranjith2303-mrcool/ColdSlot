const express = require("express");
const router = express.Router();
const {
    generateBill,
    getMyBills,
    getAllBills,
    updateBillStatus
} = require("../controller/billingController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.post("/generate", authMiddleware, generateBill);
router.get("/my-bills", authMiddleware, getMyBills);
router.get("/", authMiddleware, roleMiddleware("admin", "operator"), getAllBills);
router.patch("/:id/status", authMiddleware, roleMiddleware("admin", "operator"), updateBillStatus);

module.exports = router;
