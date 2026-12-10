const express = require("express");
const router = express.Router();
const {
    addChamber,
    getAllChambers,
    getChamberById,
    updateChamber,
    deleteChamber
} = require("../controller/chamberController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.get("/", authMiddleware, getAllChambers);
router.get("/:id", authMiddleware, getChamberById);
router.post("/", authMiddleware, roleMiddleware("admin", "operator"), addChamber);
router.put("/:id", authMiddleware, roleMiddleware("admin", "operator"), updateChamber);
router.delete("/:id", authMiddleware, roleMiddleware("admin"), deleteChamber);

module.exports = router;
