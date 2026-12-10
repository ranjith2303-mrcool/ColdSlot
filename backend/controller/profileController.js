const User = require("../models/user");
const fs = require("fs");
const path = require("path");

const removeOldPhoto = (photoPath) => {
    if (!photoPath || !photoPath.startsWith("/uploads/")) return;
    const filename = path.basename(photoPath);
    const fullPath = path.join(__dirname, "../uploads", filename);
    if (fs.existsSync(fullPath)) {
        try {
            fs.unlinkSync(fullPath);
        } catch (err) {
            console.error("Failed to remove old profile photo:", err.message);
        }
    }
};

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { name, email, age, phone, address } = req.body;
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (name !== undefined) user.name = String(name).trim();
        if (email !== undefined) {
            const normalizedEmail = String(email).toLowerCase().trim();
            const existing = await User.findOne({ email: normalizedEmail, _id: { $ne: req.user.id } });
            if (existing) {
                return res.status(409).json({
                    success: false,
                    message: "Email is already in use"
                });
            }
            user.email = normalizedEmail;
        }
        if (age !== undefined && age !== "") {
            if (Number(age) < 18) {
                return res.status(400).json({
                    success: false,
                    message: "Age must be at least 18"
                });
            }
            user.age = Number(age);
        }
        if (phone !== undefined) user.phone = String(phone).trim();
        if (address !== undefined) user.address = String(address).trim();

        if (req.file) {
            removeOldPhoto(user.profilePhoto);
            user.profilePhoto = `/uploads/${req.file.filename}`;
        }

        await user.save();

        const safeUser = await User.findById(user._id).select("-password");
        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: safeUser
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const uploadProfilePhoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image file to upload"
            });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        removeOldPhoto(user.profilePhoto);
        user.profilePhoto = `/uploads/${req.file.filename}`;
        await user.save();

        const safeUser = await User.findById(user._id).select("-password");
        res.status(200).json({
            success: true,
            message: "Profile photo uploaded successfully",
            profilePhoto: safeUser.profilePhoto,
            user: safeUser
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { getProfile, updateProfile, uploadProfilePhoto };
