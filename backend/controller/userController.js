const User = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const registerUser = async (req, res) => {
    try{
        const { name, email, password, age, role } = req.body;
        if (!name || !email || !password || !age || !role) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }
        if(role !== "trader" && role !== "operator"){
            return res.status(400).json({
                success: false,
                message: "Invalid role"
            });
        }
        const existingUser = await User.findOne({ email });
        if(existingUser){
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const data = new User({
            name,
            email,
            password: hashedPassword,
            age,
            role
        });
        await data.save();
        res.status(201).json({
            success: true,
            message: "Registration successful"
        });
    }catch(error){
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};
const loginUser=async(req, res)=>{
    try {
        const { email, password } = req.body;
        if(!email||!password){
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }
        const user = await User.findOne({ email });
        if(!user){
            return res.status(400).json({
                success: false,
                message: "User not found"
            });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch){
            return res.status(400).json({
                success: false,
                message: "Incorrect password"
            });
        }
        const token=jwt.sign(
            {
                id: user._id,
                role: user.role
            },process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );
        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                age: user.age,
                role: user.role
            }
        });
    }catch(error){
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};
module.exports = { registerUser, loginUser };