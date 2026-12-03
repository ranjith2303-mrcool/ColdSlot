const express = require("express");
const router = express.Router();
const {
    generateBill,
    getMyBills,
    getAllBills
} = require("../controller/billingController");
router.post("/generate", generateBill);
router.get("/my-bills", getMyBills);
router.get("/", getAllBills);
module.exports = router;