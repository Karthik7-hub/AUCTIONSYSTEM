const Team = require('../models/Team');
const Player = require('../models/Player');
const Auction = require('../models/Auction');
const AuctionEngine = require('../services/AuctionEngine');
const { isAuthorizedForAuction } = require('../middleware/auth');
const { sanitizePhotoUrl } = require('../utils/photoUrl');

const HEX_COLOR_REGEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const normalizeTeamLogo = (rawLogo) => String(rawLogo ?? '').trim().toUpperCase().slice(0, 3);

const normalizeTeamColor = (rawColor, fallback = '#3B82F6') => {
    const trimmed = String(rawColor ?? '').trim();
    if (!trimmed) return fallback;
    if (!HEX_COLOR_REGEX.test(trimmed)) {
        const err = new Error('Team color must be a valid hex code (e.g. #3B82F6).');
        err.status = 400;
        throw err;
    }
    return trimmed;
};

const createTeam = async (req, res) => {
    try {
        let { auctionId, name, budget, color, logoText, photoUrl } = req.body;
        if (!name || !String(name).trim()) {
            return res.status(400).json({ error: "Team name is required" });
        }
        const budgetNum = Number(budget);
        if (isNaN(budgetNum) || budgetNum <= 0) {
            return res.status(400).json({ error: "Valid positive budget is required" });
        }

        const isObjectId = /^[a-fA-F0-9]{24}$/.test(auctionId);
        if (!isObjectId) {
            const auction = await Auction.findOne({ slug: auctionId }).select('_id').lean();
            if (!auction) return res.status(404).json({ error: "Auction not found" });
            auctionId = auction._id;
        }

        if (!isAuthorizedForAuction(req.tokenPayload, auctionId)) {
            return res.status(403).json({ error: "Forbidden: You are not authorized for this tournament" });
        }

        const cleanPhotoUrl = photoUrl !== undefined ? sanitizePhotoUrl(photoUrl) : '';
        const cleanColor = normalizeTeamColor(color, '#3b82f6');
        const cleanLogoText = normalizeTeamLogo(logoText);

        const team = new Team({
            auctionId,
            name: String(name).trim(),
            budget: budgetNum,
            spent: 0,
            color: cleanColor,
            logoText: cleanLogoText,
            photoUrl: cleanPhotoUrl,
            players: []
        });
        await team.save();

        // Sync into RAM engine cache
        AuctionEngine.addOrUpdateTeam(auctionId, team);

        const emit = req.emitToAuction || ((id, ev, d) => req.io.to(id).emit(ev, d));
        emit(auctionId.toString(), 'team_updated', { team });
        res.status(201).json(team);
    } catch (err) {
        res.status(err.status || 500).json({ error: err.message });
    }
};

const bulkCreateTeams = async (req, res) => {
    try {
        let { auctionId, teams } = req.body;
        if (!auctionId || !Array.isArray(teams)) {
            return res.status(400).json({ error: "Invalid payload. 'auctionId' and 'teams' array are required." });
        }

        const isObjectId = /^[a-fA-F0-9]{24}$/.test(auctionId);
        let auctionObj = null;
        if (!isObjectId) {
            auctionObj = await Auction.findOne({ slug: auctionId }).select('_id status isActive').lean();
            if (!auctionObj) return res.status(404).json({ error: "Auction not found" });
            auctionId = auctionObj._id;
        } else {
            auctionObj = await Auction.findById(auctionId).select('_id status isActive').lean();
            if (!auctionObj) return res.status(404).json({ error: "Auction not found" });
        }

        if (!isAuthorizedForAuction(req.tokenPayload, auctionId)) {
            return res.status(403).json({ error: "Forbidden: You are not authorized for this tournament" });
        }
        if (auctionObj.status === 'completed' || auctionObj.isActive === false) {
            return res.status(400).json({ error: "Cannot import teams into a completed tournament" });
        }

        const existingTeams = await Team.find({ auctionId }).select('name').lean();
        const existingNames = new Set(existingTeams.map(t => t.name.trim().toLowerCase()));

        const validDocs = [];
        const errors = [];

        teams.forEach((item, index) => {
            const parsedRowNum = Number(item?.rowNumber);
            const rowNumber = Number.isInteger(parsedRowNum) && parsedRowNum > 0 ? parsedRowNum : index + 1;
            const name = item.name ? String(item.name).trim() : '';
            const budget = Number(item.budget);

            if (!name) {
                errors.push({ row: rowNumber, error: "Missing team name" });
                return;
            }
            if (isNaN(budget) || budget <= 0) {
                errors.push({ row: rowNumber, error: "Invalid or missing budget" });
                return;
            }

            let cleanColor = '#3b82f6';
            try {
                cleanColor = normalizeTeamColor(item.color, '#3b82f6');
            } catch (colorErr) {
                errors.push({ row: rowNumber, error: colorErr.message });
                return;
            }

            let cleanPhotoUrl = '';
            if (item.photoUrl !== undefined && String(item.photoUrl).trim() !== '') {
                try {
                    cleanPhotoUrl = sanitizePhotoUrl(item.photoUrl);
                } catch (photoErr) {
                    errors.push({ row: rowNumber, error: photoErr.message });
                    return;
                }
            }

            if (existingNames.has(name.toLowerCase())) {
                errors.push({ row: rowNumber, error: `Duplicate team name: "${name}"` });
                return;
            }

            existingNames.add(name.toLowerCase());
            validDocs.push({
                auctionId,
                name,
                budget,
                spent: 0,
                color: cleanColor,
                logoText: normalizeTeamLogo(item.logoText),
                photoUrl: cleanPhotoUrl,
                players: []
            });
        });

        let createdTeams = [];
        if (validDocs.length > 0) {
            createdTeams = await Team.insertMany(validDocs);
            createdTeams.forEach(t => AuctionEngine.addOrUpdateTeam(auctionId, t));
            const [allTeams, allPlayers] = await Promise.all([
                Team.find({ auctionId }).lean(),
                Player.find({ auctionId }).sort({ order: 1 }).lean()
            ]);
            const emit = req.emitToAuction || ((id, ev, d) => req.io.to(id).emit(ev, d));
            emit(auctionId.toString(), 'data_refreshed', { teams: allTeams, players: allPlayers, updatedAt: Date.now() });
        }

        res.json({
            success: true,
            importedCount: createdTeams.length,
            failedCount: errors.length,
            errors,
            teams: createdTeams
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateTeam = async (req, res) => {
    try {
        const teamToUpdate = await Team.findById(req.params.id);
        if (!teamToUpdate) return res.status(404).json({ error: "Team not found" });

        if (!isAuthorizedForAuction(req.tokenPayload, teamToUpdate.auctionId)) {
            return res.status(403).json({ error: "Forbidden: You are not authorized for this tournament" });
        }

        const updatePayload = {};
        if (req.body.name !== undefined) {
            const trimmedName = String(req.body.name).trim();
            if (!trimmedName) return res.status(400).json({ error: "Team name is required" });
            updatePayload.name = trimmedName;
        }
        if (req.body.budget !== undefined) {
            const b = Number(req.body.budget);
            if (isNaN(b) || b <= 0) return res.status(400).json({ error: "Budget must be a positive number" });
            updatePayload.budget = b;
        }
        if (req.body.color !== undefined) updatePayload.color = normalizeTeamColor(req.body.color, '#3b82f6');
        if (req.body.logoText !== undefined) updatePayload.logoText = normalizeTeamLogo(req.body.logoText);
        if (req.body.photoUrl !== undefined) updatePayload.photoUrl = sanitizePhotoUrl(req.body.photoUrl);

        const team = await Team.findByIdAndUpdate(req.params.id, updatePayload, { returnDocument: 'after' });
        if (!team) return res.status(404).json({ error: "Team not found" });

        // Sync into RAM engine cache
        AuctionEngine.addOrUpdateTeam(team.auctionId, team);

        const emit = req.emitToAuction || ((id, ev, d) => req.io.to(id).emit(ev, d));
        emit(team.auctionId.toString(), 'team_updated', { team });
        res.json(team);
    } catch (err) {
        res.status(err.status || 500).json({ error: err.message });
    }
};

const deleteTeam = async (req, res) => {
    try {
        const team = await Team.findById(req.params.id);
        if (!team) return res.status(404).json({ error: "Team not found" });

        const auctionId = team.auctionId.toString();
        if (!isAuthorizedForAuction(req.tokenPayload, auctionId)) {
            return res.status(403).json({ error: "Forbidden: You are not authorized for this tournament" });
        }

        // Fetch IDs of players owned by this team to reset their status on the client
        const resetPlayers = await Player.find({ soldTo: req.params.id }).select('_id').lean();
        const resetPlayerIds = resetPlayers.map(p => p._id.toString());

        await Team.findByIdAndDelete(req.params.id);
        // Reset players owned by this team in DB
        await Player.updateMany(
            { soldTo: req.params.id },
            { isSold: false, isUnsold: false, soldTo: null, soldPrice: 0, soldAt: null, bidHistory: [] }
        );

        // Sync deletion and player resets into RAM engine cache
        const updatedAuctionState = AuctionEngine.deleteTeam(auctionId, req.params.id, resetPlayerIds);

        const emit = req.emitToAuction || ((id, ev, d) => req.io.to(id).emit(ev, d));
        if (updatedAuctionState) {
            emit(auctionId, 'auction_state', updatedAuctionState);
        }
        emit(auctionId, 'team_deleted', { teamId: req.params.id, resetPlayerIds });
        res.json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    createTeam,
    bulkCreateTeams,
    updateTeam,
    deleteTeam
};
