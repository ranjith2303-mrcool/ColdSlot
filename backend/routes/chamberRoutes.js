const express = require("express");
const router = express.Router();
const {
    addChamber,
    getAllChambers,
    getChamberById,
    updateChamber,
    deleteChamber
} = require("../controller/chamberController");
router.post("/", addChamber);
router.get("/", getAllChambers);
router.get("/:id", getChamberById);
router.put("/:id", updateChamber);
router.delete("/:id", deleteChamber);
module.exports = router;