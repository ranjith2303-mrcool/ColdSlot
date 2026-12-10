const express = require("express");
const router = express.Router();
const {registerUser,loginUser}=require("../controller/userController");
const rateLimitMiddleware=require("../middleware/rateLimitMiddleware");
router.post("/register",rateLimitMiddleware, registerUser);
router.post("/login", rateLimitMiddleware,loginUser);
module.exports = router;
