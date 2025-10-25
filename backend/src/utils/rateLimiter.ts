import rateLimit from "express-rate-limit";

export const uploadRateLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 5, // limit each IP to 5 uploads per minute
    message: {
        success: false,
        message: "Too many upload requests. Please wait a minute and try again.",
    },
    standardHeaders: true,
    legacyHeaders: false,
});
