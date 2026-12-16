const { verifySocketToken } = require('../middleware/auth');
const AuctionEngine = require('../services/AuctionEngine');
const Player = require('../models/Player');
const Team = require('../models/Team');

const registerAuctionSockets = (io) => {
    io.on('connection', (socket) => {

        socket.on('join_auction', async (auctionId) => {
            if (!auctionId) return;
            const idStr = String(auctionId);
            socket.join(idStr);
            const state = await AuctionEngine.initializeRoom(idStr);
            
            // Server-derived presence count from actual room size
            const roomSize = io.sockets.adapter.rooms.get(idStr)?.size || 1;

            socket.emit('auction_state', {
                version: state.version,
                currentBid: state.currentBid,
                leadingTeamId: state.leadingTeamId,
                currentPlayerId: state.currentPlayerId,
                status: state.status,
                bidHistory: state.bidHistory,
                timestamp: Date.now()
            });

            io.to(idStr).emit('presence_update', { viewerCount: roomSize });
        });

        // Connection teardown hook with room-derived presence calculation
        socket.on('disconnecting', () => {
            const rooms = Array.from(socket.rooms);
            rooms.forEach(room => {
                const roomStr = String(room);
                if (roomStr !== socket.id) {
                    const currentSize = io.sockets.adapter.rooms.get(roomStr)?.size || 1;
                    const newSize = Math.max(0, currentSize - 1);
                    io.to(roomStr).emit('presence_update', { viewerCount: newSize });
                }
            });
        });

        // --- ADMIN SOCKET EVENTS (JWT protected with Auction-ID Authorization) ---

        socket.on('start_player', async ({ auctionId, playerId, basePrice, token }) => {
            if (!auctionId || !playerId || !token) return;
            const idStr = String(auctionId);
            const authPayload = verifySocketToken(token, idStr);
            if (!authPayload) {
                socket.emit('error', 'Unauthorized: Invalid token or auction mismatch');
                return;
            }

            try {
                const state = await AuctionEngine.initializeRoom(idStr);
                const cachedPlayer = state.players.get(String(playerId));
                const actualBasePrice = cachedPlayer ? cachedPlayer.basePrice : (basePrice || 20);

                // If player was previously sold, refund previous buyer
                if (cachedPlayer && cachedPlayer.isSold && cachedPlayer.soldTo) {
                    const prevTeamId = String(cachedPlayer.soldTo);
                    const prevSoldPrice = cachedPlayer.soldPrice || 0;
                    const prevTeam = state.teams.get(prevTeamId);
                    if (prevTeam) {
                        prevTeam.spent = Math.max(0, (prevTeam.spent || 0) - prevSoldPrice);
                        prevTeam.playerSet.delete(String(playerId));
                        prevTeam.players = (prevTeam.players || []).filter(p => String(p) !== String(playerId));
                    }
                    await Team.findByIdAndUpdate(prevTeamId, {
                        $inc: { spent: -prevSoldPrice },
                        $pull: { players: playerId }
                    });
                    if (prevTeam) {
                        io.to(idStr).emit('team_updated', { team: prevTeam });
                    }
                }

                state.currentBid = actualBasePrice;
                state.leadingTeamId = null;
                state.currentPlayerId = String(playerId);
                state.status = 'ACTIVE';
                state.bidHistory = [];
                state.version += 1;

                if (cachedPlayer) {
                    cachedPlayer.isUnsold = false;
                    cachedPlayer.isSold = false;
                    cachedPlayer.soldTo = null;
                    cachedPlayer.soldPrice = 0;
                    cachedPlayer.soldAt = null;
                    cachedPlayer.bidHistory = [];
                }

                io.to(idStr).emit('auction_state', {
                    version: state.version,
                    currentBid: state.currentBid,
                    leadingTeamId: state.leadingTeamId,
                    currentPlayerId: state.currentPlayerId,
                    status: state.status,
                    bidHistory: state.bidHistory,
                    timestamp: Date.now()
                });

                const updatedPlayer = await Player.findByIdAndUpdate(
                    playerId,
                    { isSold: false, isUnsold: false, soldTo: null, soldPrice: 0, soldAt: null, bidHistory: [] },
                    { returnDocument: 'after' }
                ).lean();

                if (updatedPlayer) {
                    AuctionEngine.addOrUpdatePlayer(idStr, updatedPlayer);
                    io.to(idStr).emit('player_updated', { player: updatedPlayer });
                }
            } catch (err) {
                console.error("❌ Error on start_player:", err.message);
                socket.emit('error', err.message);
            }
        });

        socket.on('place_bid', async ({ auctionId, teamId, amount, token }, callback) => {
            const sendAck = (response) => {
                if (typeof callback === 'function') callback(response);
            };

            if (!auctionId || !teamId || typeof amount !== 'number' || !token) {
                sendAck({ success: false, error: 'Missing required bid parameters' });
                return;
            }
            const idStr = String(auctionId);
            const authPayload = verifySocketToken(token, idStr);
            if (!authPayload) {
                sendAck({ success: false, error: 'Unauthorized: Invalid token or auction mismatch' });
                socket.emit('error', 'Unauthorized: Invalid token or auction mismatch');
                return;
            }

            try {
                const state = await AuctionEngine.initializeRoom(idStr);
                AuctionEngine.placeBid(idStr, teamId, amount);
                io.to(idStr).emit('auction_state', {
                    version: state.version,
                    currentBid: state.currentBid,
                    leadingTeamId: state.leadingTeamId,
                    currentPlayerId: state.currentPlayerId,
                    status: state.status,
                    bidHistory: state.bidHistory,
                    timestamp: Date.now()
                });
                sendAck({ success: true, currentBid: state.currentBid });
            } catch (err) {
                sendAck({ success: false, error: err.message });
                socket.emit('error', err.message);
            }
        });

        socket.on('undo_bid', async ({ auctionId, token }) => {
            if (!auctionId || !token) return;
            const idStr = String(auctionId);
            const authPayload = verifySocketToken(token, idStr);
            if (!authPayload) {
                socket.emit('error', 'Unauthorized: Invalid token or auction mismatch');
                return;
            }

            try {
                const state = await AuctionEngine.initializeRoom(idStr);
                if (state.bidHistory.length > 0) {
                    const prev = state.bidHistory.pop();
                    state.currentBid = prev.bid;
                    state.leadingTeamId = prev.leader;
                    state.version += 1;
                    io.to(idStr).emit('auction_state', {
                        version: state.version,
                        currentBid: state.currentBid,
                        leadingTeamId: state.leadingTeamId,
                        currentPlayerId: state.currentPlayerId,
                        status: state.status,
                        bidHistory: state.bidHistory,
                        timestamp: Date.now()
                    });
                }
            } catch (err) {
                socket.emit('error', err.message);
            }
        });

        socket.on('toggle_pause', async ({ auctionId, token }) => {
            if (!auctionId || !token) return;
            const idStr = String(auctionId);
            const authPayload = verifySocketToken(token, idStr);
            if (!authPayload) {
                socket.emit('error', 'Unauthorized: Invalid token or auction mismatch');
                return;
            }

            try {
                const state = await AuctionEngine.initializeRoom(idStr);
                if (state.status === 'PAUSED') {
                    // Resume to ACTIVE if there is an active player, otherwise IDLE
                    state.status = state.currentPlayerId ? 'ACTIVE' : 'IDLE';
                } else {
                    // Pause the auction room
                    state.status = 'PAUSED';
                }
                state.version += 1;
                io.to(idStr).emit('auction_state', {
                    version: state.version,
                    currentBid: state.currentBid,
                    leadingTeamId: state.leadingTeamId,
                    currentPlayerId: state.currentPlayerId,
                    status: state.status,
                    bidHistory: state.bidHistory,
                    timestamp: Date.now()
                });
            } catch (err) {
                socket.emit('error', err.message);
            }
        });

        socket.on('sell_player', async ({ auctionId, token }) => {
            if (!auctionId || !token) return;
            const idStr = String(auctionId);
            const authPayload = verifySocketToken(token, idStr);
            if (!authPayload) {
                socket.emit('error', 'Unauthorized: Invalid token or auction mismatch');
                return;
            }

            try {
                const state = await AuctionEngine.initializeRoom(idStr);
                const currentPlayerId = state.currentPlayerId;
                const leadingTeamId = state.leadingTeamId;

                await AuctionEngine.sellPlayer(idStr);

                // Broadcast updated live state
                io.to(idStr).emit('auction_state', {
                    version: state.version,
                    currentBid: state.currentBid,
                    leadingTeamId: state.leadingTeamId,
                    currentPlayerId: state.currentPlayerId,
                    status: state.status,
                    bidHistory: state.bidHistory,
                    timestamp: Date.now()
                });

                // Broadcast updated player and team documents populated from the engine state cache
                io.to(idStr).emit('player_sold', { 
                    player: state.players.get(currentPlayerId), 
                    team: state.teams.get(leadingTeamId) 
                });
            } catch (err) {
                console.error("❌ Error selling player:", err.message);
                socket.emit('error', err.message);
            }
        });

        socket.on('unsell_player', async ({ auctionId, token }) => {
            if (!auctionId || !token) return;
            const idStr = String(auctionId);
            const authPayload = verifySocketToken(token, idStr);
            if (!authPayload) {
                socket.emit('error', 'Unauthorized: Invalid token or auction mismatch');
                return;
            }

            try {
                const state = await AuctionEngine.initializeRoom(idStr);
                if (!state || (state.status !== 'ACTIVE' && state.status !== 'PAUSED') || !state.currentPlayerId) {
                    socket.emit('error', 'No active player in progress to mark unsold');
                    return;
                }

                const pId = state.currentPlayerId;
                state.status = 'UNSOLD';
                state.leadingTeamId = null;
                state.bidHistory = [];
                state.version += 1;

                const player = state.players.get(pId);
                if (player) {
                    player.isSold = false;
                    player.isUnsold = true;
                    player.soldTo = null;
                    player.soldPrice = 0;
                    player.soldAt = null;
                    player.bidHistory = [];
                }

                io.to(idStr).emit('auction_state', {
                    version: state.version,
                    currentBid: state.currentBid,
                    leadingTeamId: state.leadingTeamId,
                    currentPlayerId: state.currentPlayerId,
                    status: state.status,
                    bidHistory: state.bidHistory,
                    timestamp: Date.now()
                });

                const updatedPlayer = await Player.findByIdAndUpdate(
                    pId, 
                    { isSold: false, isUnsold: true, soldTo: null, soldPrice: 0, soldAt: null, bidHistory: [] }, 
                    { returnDocument: 'after' }
                ).lean();

                if (updatedPlayer) {
                    AuctionEngine.addOrUpdatePlayer(idStr, updatedPlayer);
                    io.to(idStr).emit('player_updated', { player: updatedPlayer });
                }
            } catch (err) {
                console.error("❌ Error unselling player:", err.message);
                socket.emit('error', err.message);
            }
        });

        socket.on('reset_round', async ({ auctionId, token }) => {
            if (!auctionId || !token) return;
            const idStr = String(auctionId);
            const authPayload = verifySocketToken(token, idStr);
            if (!authPayload) {
                socket.emit('error', 'Unauthorized: Invalid token or auction mismatch');
                return;
            }

            try {
                const state = await AuctionEngine.initializeRoom(idStr);
                Object.assign(state, { currentBid: 0, leadingTeamId: null, currentPlayerId: null, status: 'IDLE', bidHistory: [] });
                state.version += 1;
                io.to(idStr).emit('auction_state', {
                    version: state.version,
                    currentBid: state.currentBid,
                    leadingTeamId: state.leadingTeamId,
                    currentPlayerId: state.currentPlayerId,
                    status: state.status,
                    bidHistory: state.bidHistory,
                    timestamp: Date.now()
                });
            } catch (err) {
                socket.emit('error', err.message);
            }
        });

        // Forced DB refresh to keep clients in sync when a player or team is modified
        socket.on('data_update', async ({ auctionId, token }) => {
            if (!auctionId || !token) return;
            const idStr = String(auctionId);
            const authPayload = verifySocketToken(token, idStr);
            if (!authPayload) {
                socket.emit('error', 'Unauthorized: Invalid token or auction mismatch');
                return;
            }

            try {
                const [teams, players] = await Promise.all([
                    Team.find({ auctionId: idStr }).lean(),
                    Player.find({ auctionId: idStr }).sort({ order: 1 }).lean()
                ]);

                // Sync engine cache
                const state = await AuctionEngine.initializeRoom(idStr);
                if (state) {
                    state.teams.clear();
                    state.players.clear();
                    teams.forEach(t => {
                        t.playerSet = new Set((t.players || []).map(p => p.toString()));
                        state.teams.set(t._id.toString(), t);
                    });
                    players.forEach(p => {
                        state.players.set(p._id.toString(), p);
                    });
                }

                io.to(idStr).emit('data_refreshed', { teams, players, updatedAt: Date.now() });
            } catch (err) {
                console.error("❌ Error in data_update socket event:", err.message);
            }
        });
    });
};

module.exports = registerAuctionSockets;
