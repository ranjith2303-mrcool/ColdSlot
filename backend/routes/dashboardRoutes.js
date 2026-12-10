const express = require("express");
const router = express.Router();
const { getAdminDashboard, getUserDashboard } = require("../controller/dashboardController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.get("/admin", authMiddleware, roleMiddleware("admin", "operator"), getAdminDashboard);
router.get("/user", authMiddleware, getUserDashboard);

module.exports = router;
