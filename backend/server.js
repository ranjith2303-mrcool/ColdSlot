const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const chamberRoutes = require("./routes/chamberRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const lotRoutes = require("./routes/lotRoutes");
const billingRoutes = require("./routes/billingRoutes");
const app = express();
app.use(cors());
app.use(express.json());
connectDB();
app.get("/api/get", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ok success"
    });
});
app.use("/api/users", userRoutes);
app.use("/api/chambers", chamberRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/lots", lotRoutes);
app.use("/api/billings", billingRoutes);
app.listen(5001, () => {
    console.log("Server is running on port 5001");
    console.log("operation success");
});
