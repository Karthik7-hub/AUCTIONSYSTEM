import { describe, it, expect } from 'vitest';
import { AUCTION_STATUS, ROUND_STATUS } from '../src/domains/auction/constants/auctionStatus';

describe('Auction and Round Constants', () => {
    it('defines correct tournament status values', () => {
        expect(AUCTION_STATUS.DRAFT).toBe('draft');
        expect(AUCTION_STATUS.LIVE).toBe('live');
        expect(AUCTION_STATUS.COMPLETED).toBe('completed');
    });

    it('defines correct live round status values', () => {
        expect(ROUND_STATUS.IDLE).toBe('IDLE');
        expect(ROUND_STATUS.ACTIVE).toBe('ACTIVE');
        expect(ROUND_STATUS.PAUSED).toBe('PAUSED');
        expect(ROUND_STATUS.SOLD).toBe('SOLD');
        expect(ROUND_STATUS.UNSOLD).toBe('UNSOLD');
    });
});
