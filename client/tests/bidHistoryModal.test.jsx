import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi, beforeAll, afterAll } from 'vitest';
import { buildBidHistorySummary } from '../src/domains/bidding/utils/biddingUtils';
import BidHistoryModal from '../src/domains/bidding/components/BidHistoryModal/BidHistoryModal';

vi.mock('react-dom', async () => {
    const actual = await vi.importActual('react-dom');
    return {
        ...actual,
        createPortal: (node) => node
    };
});

describe('buildBidHistorySummary & BidHistoryModal', () => {
    const originalDocument = globalThis.document;

    beforeAll(() => {
        if (!globalThis.document) {
            globalThis.document = { body: {} };
        }
    });

    afterAll(() => {
        if (originalDocument === undefined) {
            delete globalThis.document;
        }
    });
    const teamMap = new Map([
        ['t1', { _id: 't1', name: 'Team Alpha', color: '#22c55e' }],
        ['t2', { _id: 't2', name: 'Team Beta', color: '#1d4ed8' }],
        ['t3', { _id: 't3', name: 'Team Gamma', color: '#000000' }]
    ]);

    it('reconstructs the missing winning bid from confirmed soldTo + soldPrice without duplicating previous bids', () => {
        const summary = buildBidHistorySummary({
            _id: 'p1',
            name: 'Sample All Rounder',
            basePrice: 500,
            isSold: true,
            soldTo: 't2',
            soldPrice: 550,
            // AuctionEngine undo stack only retains prior states
            bidHistory: [
                { bid: 500, leader: null },
                { bid: 500, leader: 't1' }
            ]
        }, teamMap);

        expect(summary.isSold).toBe(true);
        expect(summary.winningTeam?.name).toBe('Team Beta');
        expect(summary.finalPrice).toBe(550);
        expect(summary.winningBid).toEqual({
            team: teamMap.get('t2'),
            amount: 550
        });
        expect(summary.previousBids).toEqual([
            { leader: 't1', team: teamMap.get('t1'), amount: 500 }
        ]);
        expect(summary.basePrice).toBe(500);
    });

    it('avoids duplicating the winning bid when it is already present at the end of bidHistory', () => {
        const summary = buildBidHistorySummary({
            _id: 'p2',
            basePrice: 200,
            isSold: true,
            soldTo: 't2',
            soldPrice: 350,
            bidHistory: [
                { bid: 200, leader: null },
                { bid: 250, leader: 't1' },
                { bid: 300, leader: 't3' },
                { bid: 350, leader: 't2' }
            ]
        }, teamMap);

        expect(summary.winningBid?.amount).toBe(350);
        expect(summary.previousBids.map(b => [b.team?.name, b.amount])).toEqual([
            ['Team Gamma', 300],
            ['Team Alpha', 250]
        ]);
    });

    it('handles single-bid base price sales accurately', () => {
        const summary = buildBidHistorySummary({
            _id: 'p3',
            basePrice: 500,
            isSold: true,
            soldTo: 't1',
            soldPrice: 500,
            bidHistory: [{ bid: 500, leader: null }]
        }, teamMap);

        expect(summary.winningBid).toEqual({ team: teamMap.get('t1'), amount: 500 });
        expect(summary.previousBids).toEqual([]);
        expect(summary.basePrice).toBe(500);
    });

    it('renders rectangular cached thumbnail, dynamic Sold To banner, winning badge, and bid rows cleanly', () => {
        const html = renderToStaticMarkup(
            <BidHistoryModal
                historyPlayer={{
                    _id: 'p1',
                    name: 'Sample Player One',
                    role: 'All Rounder',
                    category: 'Icon',
                    basePrice: 500,
                    isSold: true,
                    soldTo: 't2',
                    soldPrice: 550,
                    photoUrl: 'https://drive.google.com/open?id=FakeTestDriveFile987',
                    bidHistory: [
                        { bid: 500, leader: null },
                        { bid: 500, leader: 't1' }
                    ]
                }}
                onClose={() => {}}
                teamMap={teamMap}
            />
        );

        expect(html).toContain('Bidding History');
        expect(html).toContain('player-avatar--history-rect');
        expect(html).toContain('player-avatar--rect');
        expect(html).toContain('https://drive.google.com/thumbnail?id=FakeTestDriveFile987&amp;sz=w200');
        expect(html).toContain('SOLD TO');
        expect(html).toContain('Team Beta');
        expect(html).toContain('FINAL PRICE');
        expect(html).toContain('₹550L');
        expect(html).toContain('WINNING BID');
        expect(html).toContain('Team Alpha');
        expect(html).toContain('₹500L');
        expect(html).toContain('Base price');
        expect(html).toContain('--team-base-end');
    });

    it('renders cleanly when player has no photoUrl and supports fallback team metadata', () => {
        const html = renderToStaticMarkup(
            <BidHistoryModal
                historyPlayer={{
                    _id: 'p4',
                    name: 'Legacy Result Player',
                    role: 'Batsman',
                    basePrice: 100,
                    soldPrice: 400,
                    teamName: 'Team Delta',
                    teamColor: '#ef4444',
                    photoUrl: ''
                }}
                onClose={() => {}}
                teamMap={new Map()}
            />
        );

        expect(html).toContain('Legacy Result Player');
        expect(html).toContain('Team Delta');
        expect(html).toContain('₹400L');
        expect(html).toContain('WINNING BID');
        expect(html).not.toContain('player-avatar--history-rect');
    });
});
