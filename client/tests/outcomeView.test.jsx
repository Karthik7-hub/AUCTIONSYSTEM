import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import OutcomeView from '@domains/viewer/components/LiveAuctionPanel/components/OutcomeView/OutcomeView';

describe('OutcomeView Regression Tests', () => {
    it('omits leading team and NO TEAM on UNSOLD and preserves 0 base price', () => {
        const html = renderToStaticMarkup(
            <OutcomeView
                currentPlayer={{
                    _id: 'p1',
                    name: 'Zero Price Player',
                    role: 'Bowler',
                    category: 'Tier 1, Marquee',
                    basePrice: 0,
                    photoUrl: ''
                }}
                leadingTeam={{ _id: 't1', name: 'Team Karthik', photoUrl: 'https://example.com/cap.jpg' }}
                isSold={false}
                formattedPrice="₹0L"
            />
        );

        expect(html).toContain('Zero Price Player');
        expect(html).toContain('₹0L');
        expect(html).toContain('UNSOLD');
        expect(html).toContain('PASSED');
        expect(html).not.toContain('₹200L');
        expect(html).not.toContain('TEAM KARTHIK');
        expect(html).not.toContain('NO TEAM');
        expect(html).toContain('No photograph for Zero Price Player');
    });

    it('renders player and team Drive photos on SOLD without errors', () => {
        const driveUrl = 'https://drive.google.com/open?id=1i70SQ0klI7PtPUYJf7pnu6sijE8DiCaJ';
        const html = renderToStaticMarkup(
            <OutcomeView
                currentPlayer={{
                    _id: 'p2',
                    name: 'Vana Someswara Rao',
                    role: 'All Rounder',
                    category: 'Icon',
                    basePrice: 500,
                    photoUrl: driveUrl
                }}
                leadingTeam={{
                    _id: 't1',
                    name: 'Team Karthik',
                    photoUrl: driveUrl
                }}
                isSold={true}
                formattedPrice="₹550L"
            />
        );

        expect(html).toContain('Vana Someswara Rao');
        expect(html).toContain('TEAM KARTHIK');
        expect(html).toContain('₹500L');
        expect(html).toContain('>550<');
        expect(html).toContain('https://drive.google.com/thumbnail?id=1i70SQ0klI7PtPUYJf7pnu6sijE8DiCaJ&amp;sz=w1000');
    });
});
