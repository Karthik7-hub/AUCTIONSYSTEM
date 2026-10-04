const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Auction = require('../models/Auction');
const { signTokens, JWT_REFRESH_SECRET } = require('../middleware/auth');

// Host login verify
const verifyAdmin = async (req, res) => {
    try {
        const { auctionId, password } = req.body;
        if (!auctionId || !password) {
            return res.status(400).json({ success: false, error: 'Auction ID and password are required' });
        }

        let auction = null;
        const isObjectId = /^[a-fA-F0-9]{24}$/.test(auctionId);
        if (isObjectId) {
            auction = await Auction.findById(auctionId).select('accessCode _id').lean();
        } else {
            auction = await Auction.findOne({ slug: auctionId }).select('accessCode _id').lean();
        }

        if (!auction || !auction.accessCode) return res.status(404).json({ success: false, error: 'Auction not found' });

        let isMatch = false;
        if (auction.accessCode.startsWith('$2a$') || auction.accessCode.startsWith('$2b$')) {
            isMatch = await bcrypt.compare(String(password), auction.accessCode);
        } else {
            // Legacy plaintext fallback
            isMatch = (auction.accessCode === String(password));
            if (isMatch) {
                // Transparently upgrade to bcrypt hash
                const hashed = await bcrypt.hash(String(password), 10);
                await Auction.findByIdAndUpdate(auction._id, { accessCode: hashed });
            }
        }

        if (!isMatch) return res.status(401).json({ success: false, error: 'Invalid password' });

        const { accessToken, refreshToken } = signTokens({
            role: 'host',
            auctionId: auction._id.toString()
        });
        res.json({
            success: true,
            auctionId: auction._id.toString(),
            slug: auction.slug,
            accessToken,
            refreshToken
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Super admin login
const superAdminLogin = async (req, res) => {
    const { password } = req.body;
    const hashedMasterPassword = process.env.SUPER_ADMIN_PASSWORD || '';
    try {
        const isValid = await bcrypt.compare(String(password), hashedMasterPassword);
        if (!isValid) {
            return res.status(401).json({ success: false, error: 'Invalid password' });
        }
    } catch {
        return res.status(401).json({ success: false, error: 'Invalid password' });
    }
    const { accessToken, refreshToken } = signTokens({ role: 'super_admin' });
    res.json({ success: true, accessToken, refreshToken });
};

// Refresh token
const refreshToken = (req, res) => {
    const { refreshToken: incomingToken } = req.body;
    if (!incomingToken) return res.status(400).json({ error: 'No refresh token' });
    try {
        const payload = jwt.verify(incomingToken, JWT_REFRESH_SECRET);
        const { role, auctionId } = payload;
        const newPayload = auctionId ? { role, auctionId } : { role };
        const { accessToken, refreshToken: newRefreshToken } = signTokens(newPayload);
        res.json({ accessToken, refreshToken: newRefreshToken });
    } catch (err) {
        res.status(401).json({ error: 'Refresh token expired or invalid. Please log in again.' });
    }
};

// Verify host token
const verifyToken = (req, res) => {
    res.json({ valid: true, role: req.tokenPayload.role, auctionId: req.tokenPayload.auctionId });
};

// Verify super admin token
const verifySuperToken = (req, res) => {
    res.json({ valid: true, role: req.tokenPayload.role });
};

// Impersonate host for tournament (Super Admin only)
const superAdminImpersonateHost = async (req, res) => {
    try {
        const { auctionId } = req.params;
        let auction = null;
        const isObjectId = /^[a-fA-F0-9]{24}$/.test(auctionId);
        if (isObjectId) {
            auction = await Auction.findById(auctionId).select('_id slug isArchived').lean();
        } else {
            auction = await Auction.findOne({ slug: auctionId }).select('_id slug isArchived').lean();
        }

        if (!auction) {
            return res.status(404).json({ success: false, error: 'Auction not found' });
        }

        const actualId = auction._id.toString();
        const { accessToken, refreshToken } = signTokens({
            role: 'host',
            auctionId: actualId
        });

        res.json({
            success: true,
            auctionId: actualId,
            slug: auction.slug,
            accessToken,
            refreshToken
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    verifyAdmin,
    superAdminLogin,
    superAdminImpersonateHost,
    refreshToken,
    verifyToken,
    verifySuperToken
};

