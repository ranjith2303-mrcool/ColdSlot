const express = require("express");
const router = express.Router();
const {
    createLot,
    getAllLots,
    getMyLots,
    getLotById,
    updateLot
} = require("../controller/lotController");
router.post("/", createLot);
router.get("/", getAllLots);
router.get("/my-lots", getMyLots);
router.get("/:id", getLotById);
router.put("/:id", updateLot);
module.exports = router;