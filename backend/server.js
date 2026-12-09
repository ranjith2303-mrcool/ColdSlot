
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");

const userRoutes = require("./routes/userRoutes");
const profileRoutes = require("./routes/profileRoutes");
const chamberRoutes = require("./routes/chamberRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const lotRoutes = require("./routes/lotRoutes");
const billingRoutes = require("./routes/billingRoutes");

const limiter = require("./middleware/rateLimitMiddleware");
const errorHandlingMiddleware = require("./middleware/errorHandlingMiddleware");

const app = express();

const allowedOrigins = [
    "http://localhost:5173",
    "https://cold-slot.vercel.app"
];

const corsOptions = {
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.use(express.json());

app.get("/api/get", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ok success"
    });
});

app.use("/api/users", limiter, userRoutes);
app.use("/api/users", limiter, profileRoutes);
app.use("/api/chambers", limiter, chamberRoutes);
app.use("/api/bookings", limiter, bookingRoutes);
app.use("/api/lots", limiter, lotRoutes);
app.use("/api/billings", limiter, billingRoutes);

app.use(errorHandlingMiddleware);

if (process.env.NODE_ENV !== "production") {
    connectDB();

    app.listen(5001, () => {
        console.log("Server is running on port 5001");
    });
}

module.exports = app;