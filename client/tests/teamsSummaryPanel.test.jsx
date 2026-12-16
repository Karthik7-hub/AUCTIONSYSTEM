import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import TeamsSummaryPanel from '@domains/teams/components/TeamsSummaryPanel/TeamsSummaryPanel';

describe('TeamsSummaryPanel', () => {
    it('renders compact captain cards without inline squad list or empty squad placeholder', () => {
        const teams = [
            {
                _id: 't1',
                name: 'Team Alpha',
                budget: 10000,
                color: '#FACC15',
                photoUrl: 'https://drive.google.com/file/d/SampleDriveId123456/view'
            },
            {
                _id: 't2',
                name: 'Team Beta',
                budget: 10000,
                color: '#000000',
                photoUrl: ''
            }
        ];

        const squadMap = new Map([
            ['t1', [{ _id: 'p1', name: 'Player One', role: 'Batsman', soldPrice: 1200 }]],
            ['t2', []]
        ]);

        const html = renderToStaticMarkup(
            <TeamsSummaryPanel teams={teams} squadMap={squadMap} config={{ roles: ['Batsman'] }} />
        );

        expect(html).toContain('Team Alpha');
        expect(html).toContain('1 Player');
        expect(html).toContain('₹8,800L');
        expect(html).toContain('₹1,200L');

        expect(html).toContain('Team Beta');
        expect(html).toContain('0 Players');
        expect(html).toContain('₹10,000L');
        expect(html).toContain('₹0L');

        expect(html).toContain('View Squad');
        expect(html).toContain('https://drive.google.com/thumbnail?id=SampleDriveId123456&amp;sz=w1000');
        expect(html).toContain('team-card__captain-fallback');

        // Inline squad list and old empty squad message must not be rendered
        expect(html).not.toContain('Empty Squad');
        expect(html).not.toContain('Player One');
    });

    it('marks negative remaining purse clearly', () => {
        const teams = [
            { _id: 't1', name: 'Team Over', budget: 500, color: '#EF4444', photoUrl: '' }
        ];
        const squadMap = new Map([
            ['t1', [{ _id: 'p1', name: 'Expensive Player', role: 'Bowler', soldPrice: 750 }]]
        ]);

        const html = renderToStaticMarkup(
            <TeamsSummaryPanel teams={teams} squadMap={squadMap} />
        );

        expect(html).toContain('team-card__stat-value--negative');
        expect(html).toContain('-₹250L');
        expect(html).toContain('₹750L');
    });
});
