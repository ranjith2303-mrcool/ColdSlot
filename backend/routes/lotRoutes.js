const express = require("express");
const router = express.Router();
const {
    createLot,
    getAllLots,
    getMyLots,
    getLotById,
    updateLot,
    deleteLot
} = require("../controller/lotController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.post("/", authMiddleware, createLot);
router.get("/", authMiddleware, roleMiddleware("admin", "operator"), getAllLots);
router.get("/my-lots", authMiddleware, getMyLots);
router.get("/:id", authMiddleware, getLotById);
router.put("/:id", authMiddleware, updateLot);
router.delete("/:id", authMiddleware, deleteLot);

module.exports = router;
