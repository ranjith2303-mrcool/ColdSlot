const User=require("../models/user")
const registerUser=async(req,res)=>{
    try{
        const { name, email, password, age, role }= req.body
        if(!name||!email||!password||!age||!role){
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }
        if (role!=="trader"&&role!=="operator"){
            return res.status(400).json({
                success:false,
                message:"Invalid role"
            });
        }  
        const existingUser = await User.findOne({ email });
        if (existingUser){
            return res.status(409).json({
                success:false,
                message:"User already exists"
            });
        }
        const data = new User({
            name,
            email,
            password,
            age,
            role
        });
        await data.save();
        res.status(201).json({
            success: true,
            message: "Registration successful"
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email||!password){
            return res.status(400).json({
                success:false,
                message:"Email and password are required"
            });
        }
        const user = await User.findOne({ email });
        if(!user){
            return res.status(400).json({
                success:false,
                message:"User not found"
            });
        }
        if(user.password !== password){
            return res.status(400).json({
                success:false,
                message:"Incorrect password"
            });
        }
        res.status(200).json({
            success:true,
            message:"Login successful",
            user:{
                id: user._id,
                name: user.name,
                email: user.email,
                age: user.age,
                role: user.role
            }
        });
    }catch(error){
        res.status(500).json({
            success:false,
            message:"Login failed"
        });
    }
};

module.exports={registerUser, loginUser};