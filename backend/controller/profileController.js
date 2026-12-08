const User=require("../models/user");
const getProfile=async(req, res)=>{
    try{
        const user=await User.findById(req.user.id).select("-password");
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        res.status(200).json({
            success:true,
            message:"Profile fetched successfully",
            user
        });
    }catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};
const updateProfile=async(req, res)=>{
    try{
        const { name, email, age }=req.body;
        const user=await User.findByIdAndUpdate(
            req.user.id,
            {
                name,
                email,
                age
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        res.status(200).json({
            success:true,
            message:"Profile updated successfully",
            user
        });
    }catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};
module.exports = {getProfile, updateProfile};