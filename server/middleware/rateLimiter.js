const { rateLimit } = require('express-rate-limit');

/**
 * Brute-force protection for authentication endpoints.
 * - Only counts FAILED attempts (skipSuccessfulRequests: true).
 * - Entering the correct password does not consume or decrement the limit.
 * - 15 failed attempts allowed per 15-minute window.
 */
const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 15,
    skipSuccessfulRequests: true, // Successful 2xx responses are not counted
    standardHeaders: true,        // Sends RateLimit-* headers so client knows how long to wait
    legacyHeaders: false,
    handler: (req, res, next, options) => {
        const retryAfterMinutes = Math.ceil(options.windowMs / 60000);
        res.status(429).json({
            success: false,
            error: `Too many failed login attempts. Please try again in ${retryAfterMinutes} minutes.`
        });
    }
});

module.exports = { loginRateLimiter };

