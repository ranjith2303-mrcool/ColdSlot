const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true,
        trim: true
    },
    email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password:{
        type: String,
        required: true,
        minlength: 8
    },
    age:{
        type: Number,
        required: true,
        min: 18
    },
    role:{
        type: String,
        enum: ["admin", "operator", "trader"],
        default: "trader"
    }},{timestamps: true});
module.exports = mongoose.model("User", userSchema);