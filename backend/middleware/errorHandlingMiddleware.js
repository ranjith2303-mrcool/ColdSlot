const multer = require("multer");

const errorHandlingMiddleware = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "File size too large. Maximum allowed size is 5MB."
            });
        }
        return res.status(400).json({
            success: false,
            message: err.message || "File upload error"
        });
    }

    if (err.name === "ValidationError") {
        const messages = Object.values(err.errors).map((val) => val.message);
        return res.status(400).json({
            success: false,
            message: messages.join(", ")
        });
    }

    if (err.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid resource ID format"
        });
    }

    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || {})[0] || "Field";
        return res.status(409).json({
            success: false,
            message: `${field} already exists`
        });
    }

    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal server error"
    });
};

module.exports = errorHandlingMiddleware;
