require('dotenv').config(); // Nodemon watch trigger
const express = require('express');
const cors = require('cors');
const http = require('http');
const compression = require('compression'); // Speed: Gzip
const helmet = require('helmet'); // Security: Headers
const morgan = require('morgan'); // Debugging: Logger
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const registerAuctionSockets = require('./sockets/auctionSocket');

// Import Modular Routes
const authRoutes = require('./routes/authRoutes');
const auctionRoutes = require('./routes/auctionRoutes');
const teamRoutes = require('./routes/teamRoutes');
const playerRoutes = require('./routes/playerRoutes');

const app = express();
const server = http.createServer(app);

// --- MIDDLEWARE ---
app.use(helmet()); // Secure HTTP headers
app.use(compression()); // Compress all responses
app.use(morgan('tiny')); // Log requests to console

const rawOrigins = process.env.CLIENT_URL || '*';
const allowedOrigins = rawOrigins.split(',').map(origin => origin.trim().replace(/\/$/, ''));

// When origin is wildcard, reflect the request's origin dynamically (CORS spec prohibits credentials:true with literal '*')
const corsOriginHandler = (origin, callback) => {
    if (!origin) return callback(null, true); // Allow non-browser requests (Postman, server-to-server)
    if (rawOrigins === '*' || allowedOrigins.includes('*')) return callback(null, origin); // Reflect request origin dynamically
    if (allowedOrigins.includes(origin) || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
        return callback(null, origin);
    }
    // Allow local network IP testing in non-production environments
    if (process.env.NODE_ENV !== 'production') {
        return callback(null, origin);
    }
    console.warn(`⚠️ CORS blocked request from unauthorized origin: ${origin}`);
    callback(new Error(`CORS Policy Violation: Access from origin ${origin} is blocked.`));
};

app.use(cors({
    origin: corsOriginHandler,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));
app.use(express.json({ limit: '1mb' }));

// Initialize Socket.io early
const io = new Server(server, {
    cors: {
        origin: corsOriginHandler,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
        credentials: true
    },
    transports: ['websocket', 'polling'],
    pingTimeout: 60000,
    pingInterval: 25000
});

// Middleware to attach scoped Socket.io emit helper to request object
app.use((req, res, next) => {
    req.io = io;
    req.emitToAuction = (auctionId, event, data) => io.to(String(auctionId)).emit(event, data);
    next();
});

// Root & Wake endpoints
app.get("/", (req, res) => res.status(200).send("Server is alive 🚀"));
app.get("/api/wake", (req, res) => res.status(200).send("OK"));

// --- STARTUP ---
const PORT = process.env.PORT || 5000;

(async () => {
    // Connect to database before accepting requests
    await connectDB();

    // --- API ROUTES ---
    app.use(authRoutes);
    app.use(auctionRoutes);
    app.use(teamRoutes);
    app.use(playerRoutes);

    // --- SOCKET.IO LOGIC ---
    registerAuctionSockets(io);

    // Catch-all route handler for undefined API endpoints
    app.use((req, res) => res.status(404).json({ error: `Not Found: ${req.originalUrl}` }));

    // Global error handler middleware
    app.use((err, req, res, next) => {
        console.error("🔥 Server Error:", err.message);
        res.status(err.status || 500).json({ error: err.message || "Internal Server Error" });
    });

    server.listen(PORT, '0.0.0.0', () => console.log(`🚀 Server running on port ${PORT} (0.0.0.0)`));
})();