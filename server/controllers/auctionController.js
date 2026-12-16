const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Auction = require('../models/Auction');
const Team = require('../models/Team');
const Player = require('../models/Player');
const AuctionEngine = require('../services/AuctionEngine');
const { isAuthorizedForAuction } = require('../middleware/auth');

// Create auction
const createAuction = async (req, res) => {
    try {
        const { name, accessCode, categories, roles, isStrictRandom, date } = req.body;
        if (!name || !accessCode) {
            return res.status(400).json({ error: "Tournament name and access code are required" });
        }

        const payload = {
            name: String(name).trim(),
            accessCode: await bcrypt.hash(String(accessCode), 10),
            status: 'draft',
            isActive: true
        };

        if (Array.isArray(categories)) payload.categories = categories.map(s => String(s).trim()).filter(Boolean);
        if (Array.isArray(roles)) payload.roles = roles.map(s => String(s).trim()).filter(Boolean);
        if (typeof isStrictRandom === 'boolean') payload.isStrictRandom = isStrictRandom;
        if (date) payload.date = new Date(date);

        const auction = new Auction(payload);
        await auction.save();

        // Return without hashed accessCode
        const result = auction.toObject();
        delete result.accessCode;
        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get all active (non-archived) auctions (PUBLIC)
const getAllAuctions = async (req, res) => {
    try {
        const auctions = await Auction.find({ isArchived: { $ne: true } })
            .sort({ date: -1 })
            .select('name date isActive status categories roles slug isArchived archivedAt isStrictRandom')
            .lean();
        res.json(auctions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get archived auctions (SUPER ADMIN ONLY)
const getArchivedAuctions = async (req, res) => {
    try {
        const auctions = await Auction.find({ isArchived: true })
            .sort({ archivedAt: -1 })
            .select('name date isActive status categories roles slug isArchived archivedAt isStrictRandom')
            .lean();
        res.json(auctions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Archive auction (soft delete)
const archiveAuction = async (req, res) => {
    try {
        const auctionId = req.params.id;
        const updated = await Auction.findByIdAndUpdate(
            auctionId,
            { isArchived: true, archivedAt: new Date() },
            { returnDocument: 'after' }
        ).select('-accessCode');
        if (!updated) return res.status(404).json({ error: "Auction not found" });

        if (AuctionEngine.rooms.has(auctionId)) {
            AuctionEngine.rooms.delete(auctionId);
        }
        res.json({ success: true, auction: updated });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Restore archived auction
const restoreAuction = async (req, res) => {
    try {
        const auctionId = req.params.id;
        const updated = await Auction.findByIdAndUpdate(
            auctionId,
            { isArchived: false, archivedAt: null },
            { returnDocument: 'after' }
        ).select('-accessCode');
        if (!updated) return res.status(404).json({ error: "Auction not found" });
        res.json({ success: true, auction: updated });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Update auction (using findById + save to trigger pre-save slug hooks if name modified)
const updateAuction = async (req, res) => {
    try {
        const auctionId = req.params.id;
        if (!isAuthorizedForAuction(req.tokenPayload, auctionId)) {
            return res.status(403).json({ error: "Forbidden: You are not authorized to update this tournament" });
        }

        const auction = await Auction.findById(auctionId);
        if (!auction) return res.status(404).json({ error: "Auction not found" });

        const allowedFields = ['name', 'status', 'isActive', 'categories', 'roles', 'isStrictRandom', 'date'];
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                if ((field === 'categories' || field === 'roles') && Array.isArray(req.body[field])) {
                    auction[field] = req.body[field].map(s => String(s).trim()).filter(Boolean);
                } else {
                    auction[field] = req.body[field];
                }
            }
        });

        // If password is being reset/changed, hash it
        if (req.body.accessCode) {
            auction.accessCode = await bcrypt.hash(String(req.body.accessCode), 10);
        }

        await auction.save();

        const result = auction.toObject();
        delete result.accessCode;

        const emit = req.emitToAuction || (req.io ? (id, ev, d) => req.io.to(id).emit(ev, d) : null);
        if (emit) {
            emit(auctionId.toString(), 'data_refreshed', {
                config: result,
                roles: result.roles,
                categories: result.categories,
                updatedAt: Date.now()
            });
        }

        res.json({ success: true, auction: result });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Init specific auction data (O(1) memory loading after first connection) - PUBLIC / VIEWERS
const initAuction = async (req, res) => {
    try {
        const { auctionId } = req.params;

        let auction = null;
        // Use strict 24-char hex check — mongoose.isValid() incorrectly accepts any 12-char string as ObjectId
        const isObjectId = /^[a-fA-F0-9]{24}$/.test(auctionId);
        if (isObjectId) {
            auction = await Auction.findById(auctionId).select('name isActive status categories roles slug isArchived isStrictRandom').lean();
        } else {
            auction = await Auction.findOne({ slug: auctionId }).select('name isActive status categories roles slug isArchived isStrictRandom').lean();
        }

        if (!auction || auction.isArchived) return res.status(404).json({ error: "Auction not found or archived" });

        const actualId = auction._id.toString();

        // Load room dynamically into memory engine (does db calls only once)
        const state = await AuctionEngine.initializeRoom(actualId);

        res.json({
            teams: Array.from(state.teams.values()),
            players: Array.from(state.players.values()),
            liveState: {
                currentBid: state.currentBid,
                leadingTeamId: state.leadingTeamId,
                currentPlayerId: state.currentPlayerId,
                status: state.status,
                bidHistory: state.bidHistory
            },
            config: {
                ...auction,
                auctionId: actualId
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Delete auction permanently (only if archived)
const deleteAuction = async (req, res) => {
    try {
        const auctionId = req.params.id;
        const auction = await Auction.findById(auctionId);
        if (!auction) return res.status(404).json({ error: "Auction not found" });
        if (!auction.isArchived) {
            return res.status(400).json({ error: "Auction must be archived before permanent deletion" });
        }

        await Promise.all([
            Auction.findByIdAndDelete(auctionId),
            Team.deleteMany({ auctionId }),
            Player.deleteMany({ auctionId })
        ]);

        if (AuctionEngine.rooms.has(auctionId)) {
            AuctionEngine.rooms.delete(auctionId);
        }
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    createAuction,
    getAllAuctions,
    getArchivedAuctions,
    archiveAuction,
    restoreAuction,
    updateAuction,
    initAuction,
    deleteAuction
};
