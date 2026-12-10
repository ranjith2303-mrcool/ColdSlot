const { rateLimit } = require("express-rate-limit");

const apiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    limit: 200,
    message: {
        success: false,
        message: "Too many requests. Please try again shortly."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});

const authLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    limit: 30,
    message: {
        success: false,
        message: "Too many authentication attempts. Please try again in a minute."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});

module.exports = apiLimiter;
module.exports.authLimiter = authLimiter;
