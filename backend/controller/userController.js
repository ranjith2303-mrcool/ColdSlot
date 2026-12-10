const User = require("../models/user");
const Booking = require("../models/booking");
const Lot = require("../models/lot");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const PUBLIC_ROLES = ["user", "trader", "operator"];
const ALL_ROLES = ["admin", "operator", "trader", "user"];

const formatUserResponse = (user) => ({
    id: user._id,
    _id: user._id,
    name: user.name,
    email: user.email,
    age: user.age,
    role: user.role,
    profilePhoto: user.profilePhoto || "",
    phone: user.phone || "",
    address: user.address || "",
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
});

const registerUser = async (req, res) => {
    try {
        const { name, email, password, age, role = "user", phone = "", address = "" } = req.body;

        if (!name || !email || !password || age === undefined || age === "") {
            return res.status(400).json({
                success: false,
                message: "Name, email, password, and age are required"
            });
        }

        const normalizedRole = String(role).toLowerCase().trim();
        if (!PUBLIC_ROLES.includes(normalizedRole)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role. Allowed roles: user, trader, operator"
            });
        }

        if (String(password).length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long"
            });
        }

        if (Number(age) < 18) {
            return res.status(400).json({
                success: false,
                message: "User must be at least 18 years old"
            });
        }

        const normalizedEmail = String(email).toLowerCase().trim();
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists with this email"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({
            name: String(name).trim(),
            email: normalizedEmail,
            password: hashedPassword,
            age: Number(age),
            role: normalizedRole,
            phone: String(phone).trim(),
            address: String(address).trim()
        });

        await user.save();

        res.status(201).json({
            success: true,
            message: "Registration successful",
            user: formatUserResponse(user)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || "Registration failed"
        });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const normalizedEmail = String(email).toLowerCase().trim();
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (user.isActive === false) {
            return res.status(403).json({
                success: false,
                message: "Account is deactivated. Please contact an administrator."
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES || "1d" }
        );

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: formatUserResponse(user)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || "Login failed"
        });
    }
};

const logoutUser = async (req, res) => {
    res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};

const getAllUsers = async (req, res) => {
    try {
        const { q = "", role = "", page = 1, limit = 20 } = req.query;
        const filter = {};

        if (q.trim()) {
            const regex = new RegExp(q.trim(), "i");
            filter.$or = [{ name: regex }, { email: regex }];
        }

        if (role && ALL_ROLES.includes(role.toLowerCase())) {
            filter.role = role.toLowerCase();
        }

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
        const skip = (pageNum - 1) * limitNum;

        const [users, total] = await Promise.all([
            User.find(filter)
                .select("-password")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum),
            User.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            message: "Users fetched successfully",
            data: users,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum) || 1
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch users"
        });
    }
};

const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        if (req.user.role !== "admin" && req.user.id.toString() !== id) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You can only view your own account."
            });
        }

        const user = await User.findById(id).select("-password");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "User fetched successfully",
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch user"
        });
    }
};

const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const isAdmin = req.user.role === "admin";
        const isOwner = req.user.id.toString() === id;

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You cannot update this user."
            });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const { name, email, age, phone, address, role, isActive } = req.body;

        if (name !== undefined) user.name = String(name).trim();
        if (email !== undefined) {
            const normalizedEmail = String(email).toLowerCase().trim();
            const existing = await User.findOne({ email: normalizedEmail, _id: { $ne: id } });
            if (existing) {
                return res.status(409).json({
                    success: false,
                    message: "Email is already in use by another account"
                });
            }
            user.email = normalizedEmail;
        }
        if (age !== undefined) {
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

        if (isAdmin) {
            if (role !== undefined) {
                const normalizedRole = String(role).toLowerCase().trim();
                if (!ALL_ROLES.includes(normalizedRole)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid role"
                    });
                }
                if (user._id.toString() === req.user.id.toString() && normalizedRole !== "admin") {
                    return res.status(400).json({
                        success: false,
                        message: "You cannot demote your own admin account"
                    });
                }
                user.role = normalizedRole;
            }
            if (isActive !== undefined) {
                if (user._id.toString() === req.user.id.toString() && isActive === false) {
                    return res.status(400).json({
                        success: false,
                        message: "You cannot deactivate your own account"
                    });
                }
                user.isActive = Boolean(isActive);
            }
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: formatUserResponse(user)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || "Failed to update user"
        });
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (req.user.id.toString() === id) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete your own account"
            });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.role === "admin") {
            const adminCount = await User.countDocuments({ role: "admin" });
            if (adminCount <= 1) {
                return res.status(400).json({
                    success: false,
                    message: "Cannot delete the last remaining admin account"
                });
            }
        }

        const activeBookings = await Booking.countDocuments({
            trader: id,
            status: { $in: ["Pending", "Approved", "Confirmed", "Active"] }
        });
        if (activeBookings > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete user with active or pending bookings"
            });
        }

        const storedLots = await Lot.countDocuments({
            trader: id,
            status: { $in: ["Stored", "Partially Withdrawn"] }
        });
        if (storedLots > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete user with active stored lots"
            });
        }

        await User.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: "User deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || "Failed to delete user"
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
};
