const express=require("express")
const cors=require("cors")
connectDB()
const app=express()
app.use(cors())
app.use(express.json())
app.get("/api/get",(req,res)=>{
    res.status(200).json({
        success:true,
        message:"ok success"
    })
})
app.use("/api/users", userRoutes);
app.listen(5001,()=>{
    console.log("Server is running on port 5001")
    console.log("operation success")
 })