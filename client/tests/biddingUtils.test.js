import { describe, it, expect } from 'vitest';
import {
    getBidIncrement,
    calculateNextBid,
    canTeamPlaceBid
} from '../src/domains/bidding/utils/biddingUtils';

describe('biddingUtils', () => {
    describe('getBidIncrement', () => {
        it('returns 10 for bids under 100', () => {
            expect(getBidIncrement(0)).toBe(10);
            expect(getBidIncrement(50)).toBe(10);
            expect(getBidIncrement(99)).toBe(10);
        });

        it('returns 20 for bids between 100 and 499', () => {
            expect(getBidIncrement(100)).toBe(20);
            expect(getBidIncrement(300)).toBe(20);
            expect(getBidIncrement(499)).toBe(20);
        });

        it('returns 50 for bids between 500 and 999', () => {
            expect(getBidIncrement(500)).toBe(50);
            expect(getBidIncrement(750)).toBe(50);
            expect(getBidIncrement(999)).toBe(50);
        });

        it('returns 100 for bids 1000 and above', () => {
            expect(getBidIncrement(1000)).toBe(100);
            expect(getBidIncrement(2500)).toBe(100);
        });
    });

    describe('calculateNextBid', () => {
        it('returns base price if currentBid is 0 or uninitialized', () => {
            expect(calculateNextBid(0, 50)).toBe(50);
            expect(calculateNextBid(null, 50)).toBe(50);
        });

        it('adds tiered increment to current bid', () => {
            expect(calculateNextBid(50, 20)).toBe(60);
            expect(calculateNextBid(100, 20)).toBe(120);
            expect(calculateNextBid(500, 20)).toBe(550);
            expect(calculateNextBid(1000, 20)).toBe(1100);
        });
    });

    describe('canTeamPlaceBid', () => {
        it('returns valid: true when team has sufficient purse', () => {
            const team = { budget: 1000, spent: 400 };
            expect(canTeamPlaceBid(team, 500).valid).toBe(true);
            expect(canTeamPlaceBid(team, 600).valid).toBe(true);
        });

        it('returns valid: false when team has insufficient purse', () => {
            const team = { budget: 1000, spent: 700 };
            const result = canTeamPlaceBid(team, 400);
            expect(result.valid).toBe(false);
            expect(result.reason).toContain('Insufficient purse');
        });

        it('handles null/undefined teams safely', () => {
            expect(canTeamPlaceBid(null, 100).valid).toBe(false);
        });
    });
});
