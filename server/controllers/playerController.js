const Player = require('../models/Player');
const Team = require('../models/Team');
const Auction = require('../models/Auction');
const AuctionEngine = require('../services/AuctionEngine');
const { isAuthorizedForAuction } = require('../middleware/auth');
const { sanitizePhotoUrl } = require('../utils/photoUrl');

const createPlayer = async (req, res) => {
    try {
        let { auctionId } = req.body;
        const isObjectId = /^[a-fA-F0-9]{24}$/.test(auctionId);
        let auctionObj = null;
        if (!isObjectId) {
            auctionObj = await Auction.findOne({ slug: auctionId });
            if (!auctionObj) return res.status(404).json({ error: "Auction not found" });
            auctionId = auctionObj._id;
        } else {
            auctionObj = await Auction.findById(auctionId);
            if (!auctionObj) return res.status(404).json({ error: "Auction not found" });
        }

        if (!isAuthorizedForAuction(req.tokenPayload, auctionId)) {
            return res.status(403).json({ error: "Forbidden: You are not authorized for this tournament" });
        }

        const basePriceNum = Number(req.body.basePrice);
        if (req.body.basePrice === undefined || isNaN(basePriceNum) || basePriceNum < 0) {
            return res.status(400).json({ error: "Base price cannot be negative" });
        }

        // Align casing or add role/category to config
        const role = String(req.body.role || '').trim();
        const category = String(req.body.category || '').trim();

        let updatedCategories = [...(auctionObj.categories || [])];
        let updatedRoles = [...(auctionObj.roles || [])];
        let changed = false;

        const matchedRole = updatedRoles.find(r => r.toLowerCase() === role.toLowerCase());
        let finalRole = role;
        if (matchedRole) {
            finalRole = matchedRole;
        } else if (role) {
            updatedRoles.push(role);
            finalRole = role;
            changed = true;
        }

        const matchedCat = updatedCategories.find(c => c.toLowerCase() === category.toLowerCase());
        let finalCategory = category;
        if (matchedCat) {
            finalCategory = matchedCat;
        } else if (category) {
            updatedCategories.push(category);
            finalCategory = category;
            changed = true;
        }

        if (changed) {
            auctionObj.categories = updatedCategories;
            auctionObj.roles = updatedRoles;
            await auctionObj.save();
        }

        // Fix order race: lookup highest order index instead of countDocuments
        const lastPlayer = await Player.findOne({ auctionId }).sort({ order: -1 }).select('order').lean();
        const nextOrder = lastPlayer && typeof lastPlayer.order === 'number' ? lastPlayer.order + 1 : 0;

        const name = String(req.body.name || '').trim();
        if (!name) {
            return res.status(400).json({ error: "Player name is required" });
        }

        const playerPayload = {
            name,
            role: finalRole,
            category: finalCategory,
            basePrice: basePriceNum,
            auctionId,
            order: nextOrder,
            isSold: false,
            isUnsold: false,
            soldTo: null,
            soldPrice: 0,
            bidHistory: []
        };
        if (req.body.photoUrl !== undefined) {
            playerPayload.photoUrl = sanitizePhotoUrl(req.body.photoUrl);
        }

        const player = new Player(playerPayload);
        await player.save();

        // Sync into RAM engine cache
        AuctionEngine.addOrUpdatePlayer(auctionId, player);

        const emit = req.emitToAuction || ((id, ev, d) => req.io.to(id).emit(ev, d));
        emit(auctionId.toString(), 'player_updated', {
            player,
            ...(changed ? { roles: auctionObj.roles, categories: auctionObj.categories } : {})
        });
        res.status(201).json(player);
    } catch (err) {
        res.status(err.status || 500).json({ error: err.message });
    }
};

const bulkCreatePlayers = async (req, res) => {
    try {
        let { auctionId, players } = req.body;
        if (!auctionId || !Array.isArray(players)) {
            return res.status(400).json({ error: "Invalid payload. 'auctionId' and 'players' array are required." });
        }

        const isObjectId = /^[a-fA-F0-9]{24}$/.test(auctionId);
        let auctionObj = null;
        if (!isObjectId) {
            auctionObj = await Auction.findOne({ slug: auctionId });
            if (!auctionObj) return res.status(404).json({ error: "Auction not found" });
            auctionId = auctionObj._id;
        } else {
            auctionObj = await Auction.findById(auctionId);
            if (!auctionObj) return res.status(404).json({ error: "Auction not found" });
        }

        if (!isAuthorizedForAuction(req.tokenPayload, auctionId)) {
            return res.status(403).json({ error: "Forbidden: You are not authorized for this tournament" });
        }
        if (auctionObj.status === 'completed' || auctionObj.isActive === false) {
            return res.status(400).json({ error: "Cannot import players into a completed tournament" });
        }

        const lastPlayer = await Player.findOne({ auctionId }).sort({ order: -1 }).select('order').lean();
        const baseOrder = lastPlayer && typeof lastPlayer.order === 'number' ? lastPlayer.order + 1 : 0;

        const existingPlayers = await Player.find({ auctionId }).select('name').lean();
        const existingNames = new Set(existingPlayers.map(p => p.name.trim().toLowerCase()));

        let updatedCategories = [...(auctionObj.categories || [])];
        let updatedRoles = [...(auctionObj.roles || [])];
        let changed = false;

        const validDocs = [];
        const errors = [];
        let orderOffset = 0;

        players.forEach((item, index) => {
            const parsedRowNum = Number(item?.rowNumber);
            const rowNumber = Number.isInteger(parsedRowNum) && parsedRowNum > 0 ? parsedRowNum : index + 1;
            const name = item.name ? String(item.name).trim() : '';
            const role = item.role ? String(item.role).trim() : '';
            const category = item.category ? String(item.category).trim() : '';
            const basePrice = Number(item.basePrice);

            if (!name) {
                errors.push({ row: rowNumber, error: "Missing player name" });
                return;
            }
            if (!role) {
                errors.push({ row: rowNumber, error: "Missing role" });
                return;
            }
            if (!category) {
                errors.push({ row: rowNumber, error: "Missing category" });
                return;
            }
            if (isNaN(basePrice) || basePrice < 0) {
                errors.push({ row: rowNumber, error: "Invalid or missing base price" });
                return;
            }

            let cleanPhotoUrl;
            if (item.photoUrl !== undefined && String(item.photoUrl).trim() !== '') {
                try {
                    cleanPhotoUrl = sanitizePhotoUrl(item.photoUrl);
                } catch (photoErr) {
                    errors.push({ row: rowNumber, error: photoErr.message, name });
                    return;
                }
            }

            if (existingNames.has(name.toLowerCase())) {
                errors.push({ row: rowNumber, error: `Duplicate player name: "${name}"` });
                return;
            }

            existingNames.add(name.toLowerCase());

            // Case-insensitive matching & dynamic config sync
            const matchedRole = updatedRoles.find(r => r.toLowerCase() === role.toLowerCase());
            let finalRole = role;
            if (matchedRole) {
                finalRole = matchedRole;
            } else {
                updatedRoles.push(role);
                finalRole = role;
                changed = true;
            }

            const matchedCat = updatedCategories.find(c => c.toLowerCase() === category.toLowerCase());
            let finalCategory = category;
            if (matchedCat) {
                finalCategory = matchedCat;
            } else {
                updatedCategories.push(category);
                finalCategory = category;
                changed = true;
            }

            const docPayload = {
                auctionId,
                name,
                role: finalRole,
                category: finalCategory,
                basePrice,
                order: baseOrder + orderOffset++,
                isSold: false,
                isUnsold: false,
                soldTo: null,
                soldPrice: 0,
                bidHistory: []
            };
            if (cleanPhotoUrl !== undefined) {
                docPayload.photoUrl = cleanPhotoUrl;
            }
            validDocs.push(docPayload);
        });

        if (changed) {
            auctionObj.categories = updatedCategories;
            auctionObj.roles = updatedRoles;
            await auctionObj.save();
        }

        let createdPlayers = [];
        if (validDocs.length > 0) {
            createdPlayers = await Player.insertMany(validDocs);
            createdPlayers.forEach(p => AuctionEngine.addOrUpdatePlayer(auctionId, p));
            const [allTeams, allPlayers] = await Promise.all([
                Team.find({ auctionId }).lean(),
                Player.find({ auctionId }).sort({ order: 1 }).lean()
            ]);
            const emit = req.emitToAuction || ((id, ev, d) => req.io.to(id).emit(ev, d));
            emit(auctionId.toString(), 'data_refreshed', {
                teams: allTeams,
                players: allPlayers,
                roles: auctionObj.roles,
                categories: auctionObj.categories,
                updatedAt: Date.now()
            });
        }

        res.json({
            success: true,
            importedCount: createdPlayers.length,
            failedCount: errors.length,
            errors,
            players: createdPlayers,
            roles: auctionObj.roles,
            categories: auctionObj.categories
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updatePlayer = async (req, res) => {
    try {
        const allowedUpdates = {};
        if (req.body.name !== undefined) {
            const trimmed = String(req.body.name).trim();
            if (!trimmed) return res.status(400).json({ error: "Player name cannot be empty" });
            allowedUpdates.name = trimmed;
        }

        if (req.body.basePrice !== undefined) {
            const basePriceNum = Number(req.body.basePrice);
            if (isNaN(basePriceNum) || basePriceNum < 0) {
                return res.status(400).json({ error: "Base price cannot be negative" });
            }
            allowedUpdates.basePrice = basePriceNum;
        }

        if (req.body.photoUrl !== undefined) {
            allowedUpdates.photoUrl = sanitizePhotoUrl(req.body.photoUrl);
        }

        const playerToUpdate = await Player.findById(req.params.id);
        if (!playerToUpdate) return res.status(404).json({ error: "Player not found" });

        if (!isAuthorizedForAuction(req.tokenPayload, playerToUpdate.auctionId)) {
            return res.status(403).json({ error: "Forbidden: You are not authorized for this tournament" });
        }

        let changed = false;
        const auctionObj = await Auction.findById(playerToUpdate.auctionId);
        if (auctionObj) {
            let updatedCategories = [...(auctionObj.categories || [])];
            let updatedRoles = [...(auctionObj.roles || [])];

            if (req.body.role !== undefined) {
                const role = String(req.body.role || '').trim();
                const matchedRole = updatedRoles.find(r => r.toLowerCase() === role.toLowerCase());
                if (matchedRole) {
                    allowedUpdates.role = matchedRole;
                } else if (role) {
                    updatedRoles.push(role);
                    allowedUpdates.role = role;
                    changed = true;
                }
            }

            if (req.body.category !== undefined) {
                const category = String(req.body.category || '').trim();
                const matchedCat = updatedCategories.find(c => c.toLowerCase() === category.toLowerCase());
                if (matchedCat) {
                    allowedUpdates.category = matchedCat;
                } else if (category) {
                    updatedCategories.push(category);
                    allowedUpdates.category = category;
                    changed = true;
                }
            }

            if (changed) {
                auctionObj.categories = updatedCategories;
                auctionObj.roles = updatedRoles;
                await auctionObj.save();
            }
        }

        if (typeof req.body.order === 'number') {
            allowedUpdates.order = req.body.order;
        }

        const player = await Player.findByIdAndUpdate(req.params.id, allowedUpdates, { returnDocument: 'after', runValidators: true });
        if (!player) return res.status(404).json({ error: "Player not found" });

        // Sync into RAM engine cache
        AuctionEngine.addOrUpdatePlayer(player.auctionId, player);

        const emit = req.emitToAuction || ((id, ev, d) => req.io.to(id).emit(ev, d));
        emit(player.auctionId.toString(), 'player_updated', {
            player,
            ...(changed && auctionObj ? { roles: auctionObj.roles, categories: auctionObj.categories } : {})
        });
        res.json(player);
    } catch (err) {
        res.status(err.status || 500).json({ error: err.message });
    }
};

const deletePlayer = async (req, res) => {
    try {
        const player = await Player.findById(req.params.id);
        if (!player) return res.status(404).json({ error: "Player not found" });

        const auctionId = player.auctionId.toString();
        if (!isAuthorizedForAuction(req.tokenPayload, auctionId)) {
            return res.status(403).json({ error: "Forbidden: You are not authorized for this tournament" });
        }

        let updatedTeam = null;

        if (player.isSold && player.soldTo) {
            // Refund team spent budget in database
            updatedTeam = await Team.findByIdAndUpdate(
                player.soldTo,
                { 
                    $pull: { players: player._id }, 
                    $inc: { spent: -player.soldPrice } 
                },
                { returnDocument: 'after' }
            );
        }
        
        const emit = req.emitToAuction || ((id, ev, d) => req.io.to(id).emit(ev, d));

        // Reset state if player currently active in bidding
        if (AuctionEngine.rooms.has(auctionId)) {
            const state = AuctionEngine.rooms.get(auctionId);
            if (state && String(state.currentPlayerId) === String(req.params.id)) {
                Object.assign(state, { currentBid: 0, leadingTeamId: null, currentPlayerId: null, status: 'IDLE', bidHistory: [] });
                state.version = (state.version || 0) + 1;
                emit(auctionId, 'auction_state', {
                    version: state.version,
                    currentBid: state.currentBid,
                    leadingTeamId: state.leadingTeamId,
                    currentPlayerId: state.currentPlayerId,
                    status: state.status,
                    bidHistory: [],
                    timestamp: Date.now()
                });
            }
        }

        await Player.findByIdAndDelete(req.params.id);

        // Sync deletion and team budget refund into RAM engine cache
        AuctionEngine.deletePlayer(auctionId, req.params.id, updatedTeam);

        emit(auctionId, 'player_deleted', { playerId: req.params.id, updatedTeam });
        res.json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    createPlayer,
    bulkCreatePlayers,
    updatePlayer,
    deletePlayer
};
