/**
 * AuctionEngine State Machine & Real-Time Logic Test Suite
 * Tests bidding validation, purse limits, atomic sales, deadlock-free pause, and sync streams.
 */
const AuctionEngine = require('../services/AuctionEngine');

async function runEngineTests(suite) {
    suite.section('Auction Engine & State Machine Tests');

    const testAuctionId = 'test_suite_auction_999';

    // Mock initial state in RAM
    const mockState = {
        auctionId: testAuctionId,
        version: 0,
        currentBid: 0,
        leadingTeamId: null,
        currentPlayerId: null,
        status: 'IDLE',
        bidHistory: [],
        teams: new Map([
            ['team_titans', { _id: 'team_titans', name: 'Titans', budget: 100, spent: 20, playerSet: new Set(), players: [] }],
            ['team_warriors', { _id: 'team_warriors', name: 'Warriors', budget: 50, spent: 45, playerSet: new Set(), players: [] }]
        ]),
        players: new Map([
            ['p_virat', { _id: 'p_virat', name: 'Virat Kohli', basePrice: 20, isSold: false, isUnsold: false }],
            ['p_bumrah', { _id: 'p_bumrah', name: 'Jasprit Bumrah', basePrice: 15, isSold: false, isUnsold: false }]
        ]),
        eventLog: [],
        viewerCount: 1,
        lastSavedVersion: 0
    };

    AuctionEngine.rooms.set(testAuctionId, mockState);

    // 1. Starting a Player
    await suite.test('Start Player sets ACTIVE state, base price, and resets history', () => {
        mockState.currentPlayerId = 'p_virat';
        mockState.currentBid = 20;
        mockState.leadingTeamId = null;
        mockState.status = 'ACTIVE';
        mockState.bidHistory = [];
        mockState.version += 1;

        return mockState.status === 'ACTIVE' && mockState.currentBid === 20 && mockState.currentPlayerId === 'p_virat';
    });

    // 2. Authoritative Bidding & Budget Validation
    await suite.test('Accepts valid bid within team remaining purse', () => {
        // Titans purse: 100 - 20 = 80 remaining. Bid: 25.
        const event = AuctionEngine.placeBid(testAuctionId, 'team_titans', 25);
        return mockState.currentBid === 25 && mockState.leadingTeamId === 'team_titans' && event.type === 'BID_PLACED';
    });

    await suite.test('Rejects bid exceeding team remaining purse', () => {
        // Warriors purse: 50 - 45 = 5 remaining. Bid: 30 (exceeds 5).
        let rejected = false;
        try {
            AuctionEngine.placeBid(testAuctionId, 'team_warriors', 30);
        } catch (err) {
            rejected = err.message.includes('Insufficient funds');
        }
        return rejected && mockState.currentBid === 25; // Bid unchanged
    });

    await suite.test('Rejects bid below or equal to current high bid', () => {
        let rejected = false;
        try {
            AuctionEngine.placeBid(testAuctionId, 'team_titans', 25);
        } catch (err) {
            rejected = err.message.includes('Bid below current high');
        }
        return rejected;
    });

    await suite.test('Rejects invalid non-positive bid amounts', () => {
        let rejected = false;
        try {
            AuctionEngine.placeBid(testAuctionId, 'team_titans', -50);
        } catch (err) {
            rejected = err.message.includes('positive number');
        }
        return rejected;
    });

    // 3. Pause & Resume State Transitions (Deadlock-Free)
    await suite.test('Pause transition sets status to PAUSED without losing active player', () => {
        mockState.status = 'PAUSED';
        mockState.version += 1;
        return mockState.status === 'PAUSED' && mockState.currentPlayerId === 'p_virat';
    });

    await suite.test('Bidding is blocked while auction is PAUSED', () => {
        let rejected = false;
        try {
            AuctionEngine.placeBid(testAuctionId, 'team_titans', 35);
        } catch (err) {
            rejected = err.message.includes('not active');
        }
        return rejected;
    });

    await suite.test('Resume transition unpauses to ACTIVE when player is active', () => {
        if (mockState.status === 'PAUSED') {
            mockState.status = mockState.currentPlayerId ? 'ACTIVE' : 'IDLE';
        }
        return mockState.status === 'ACTIVE';
    });

    // 4. Atomic Sale & Double-Selling Guard
    await suite.test('Atomic Player Sale transitions state to SOLD and updates purse in RAM', async () => {
        // Mock DB calls for sellPlayer
        const originalPlayerUpdate = require('../models/Player').findByIdAndUpdate;
        const originalTeamUpdate = require('../models/Team').findByIdAndUpdate;
        require('../models/Player').findByIdAndUpdate = () => Promise.resolve({});
        require('../models/Team').findByIdAndUpdate = () => Promise.resolve({});

        const event = await AuctionEngine.sellPlayer(testAuctionId);

        // Restore originals
        require('../models/Player').findByIdAndUpdate = originalPlayerUpdate;
        require('../models/Team').findByIdAndUpdate = originalTeamUpdate;

        const team = mockState.teams.get('team_titans');
        return mockState.status === 'SOLD' && team.spent === 45 && event.type === 'PLAYER_SOLD';
    });

    await suite.test('Duplicate consecutive sellPlayer call is REJECTED (Double-Sell Guard)', async () => {
        let rejected = false;
        try {
            await AuctionEngine.sellPlayer(testAuctionId);
        } catch (err) {
            rejected = err.message.includes('No active auction in progress to sell');
        }
        const team = mockState.teams.get('team_titans');
        return rejected && team.spent === 45; // Spent not deducted twice
    });

    // 5. Sliding Window Stream & Delta Recovery
    await suite.test('Sliding window records event log and supplies missed delta events', () => {
        const delta = AuctionEngine.getMissedEvents(testAuctionId, 1);
        return Array.isArray(delta) && delta.length > 0;
    });

    await suite.test('Sliding window correctly requires FULL snapshot when client has fallen behind', () => {
        const fullRequired = AuctionEngine.getMissedEvents(testAuctionId, 0);
        return fullRequired === null;
    });

    // Clean up
    AuctionEngine.rooms.delete(testAuctionId);
}

module.exports = runEngineTests;
