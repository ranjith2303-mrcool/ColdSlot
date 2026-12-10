const express = require("express");
const router = express.Router();
const {
    getProfile,
    updateProfile,
    uploadProfilePhoto
} = require("../controller/profileController");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.get("/profile", authMiddleware, getProfile);
router.put("/profile", authMiddleware, upload.single("photo"), updateProfile);
router.post("/profile/photo", authMiddleware, upload.single("photo"), uploadProfilePhoto);

module.exports = router;
