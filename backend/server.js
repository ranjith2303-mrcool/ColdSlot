const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");

dotenv.config();

const connectDB = require("./config/db");

const userRoutes = require("./routes/userRoutes");
const profileRoutes = require("./routes/profileRoutes");
const chamberRoutes = require("./routes/chamberRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const lotRoutes = require("./routes/lotRoutes");
const billingRoutes = require("./routes/billingRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const limiter = require("./middleware/rateLimitMiddleware");
const errorHandlingMiddleware = require("./middleware/errorHandlingMiddleware");

const app = express();

const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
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
app.use("/uploads", express.static(uploadsDir));

app.get("/api/get", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ColdSlot API is running locally"
    });
});

// Mount profileRoutes before userRoutes so /api/users/profile is not captured by /api/users/:id
app.use("/api/users", limiter, profileRoutes);
app.use("/api/users", limiter, userRoutes);
app.use("/api/chambers", limiter, chamberRoutes);
app.use("/api/bookings", limiter, bookingRoutes);
app.use("/api/lots", limiter, lotRoutes);
app.use("/api/billings", limiter, billingRoutes);
app.use("/api/dashboard", limiter, dashboardRoutes);

app.use(errorHandlingMiddleware);

const PORT = process.env.PORT || 5001;

if (require.main === module) {
    connectDB().then(() => {
        app.listen(PORT, () => {
            console.log(`ColdSlot server is running on http://localhost:${PORT}`);
        });
    });
}

module.exports = app;
