import React from 'react';
import { describe, it, expect, vi, beforeEach, beforeAll, afterAll } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { clearThumbnailSessionCache } from '@domains/players';

vi.mock('react-dom', async () => {
    const actual = await vi.importActual('react-dom');
    return {
        ...actual,
        createPortal: (node) => node
    };
});

import ViewerTeamModal from '@domains/teams/components/TeamsSummaryPanel/components/ViewerTeamModal/ViewerTeamModal';

describe('ViewerTeamModal Redesign Tests', () => {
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

    beforeEach(() => {
        clearThumbnailSessionCache();
    });

    it('renders two evenly split columns, team-colored hero header, captain photo, and PlayerAvatars', () => {
        const team = {
            _id: 't1',
            name: 'Team Alpha',
            color: '#8b5cf6',
            budget: 10000,
            photoUrl: 'https://example.com/captain.jpg'
        };

        const squad = Array.from({ length: 14 }, (_, idx) => ({
            _id: `p${idx + 1}`,
            name: idx === 0 ? 'Very Long Tournament Player Name For Wrapping Verification' : `Player ${idx + 1}`,
            role: idx % 2 === 0 ? 'All Rounder' : 'Batsman',
            soldPrice: 200 + idx * 10,
            photoUrl: idx === 13 ? '' : `https://example.com/p${idx + 1}.jpg`
        }));

        const html = renderToStaticMarkup(
            <ViewerTeamModal
                team={team}
                squad={squad}
                config={{ roles: ['Batsman', 'Bowler', 'All Rounder', 'Wicket Keeper'] }}
                onClose={() => {}}
            />
        );

        expect(html).toContain('team-modal__hero-header');
        expect(html).toContain('Team Alpha');
        expect(html).toContain('team-modal__captain-photo');
        expect(html).toContain('Acquired Players (14)');
        expect(html).toContain('Show Stats');
        expect(html).toContain('team-modal__col--left team-modal__col--has-next');
        expect(html).toContain('team-modal__col--right');

        // Player 1..7 on left, Player 8..14 on right (check boundary items)
        expect(html).toContain('Very Long Tournament Player Name For Wrapping Verification');
        expect(html).toContain('Player 8');
        expect(html).toContain('player-avatar--modal');
        expect(html).toContain('player-avatar--role-icon');
        expect(html).toContain('₹200L');
    });

    it('handles odd squad count, missing captain photo, and empty squad cleanly', () => {
        const teamNoPhoto = {
            _id: 't2',
            name: 'Team Beta',
            color: '#000000',
            budget: 10000,
            photoUrl: ''
        };

        const emptyHtml = renderToStaticMarkup(
            <ViewerTeamModal team={teamNoPhoto} squad={[]} onClose={() => {}} />
        );
        expect(emptyHtml).toContain('No players acquired yet.');
        expect(emptyHtml).not.toContain('team-modal__captain-photo');

        const singleHtml = renderToStaticMarkup(
            <ViewerTeamModal
                team={teamNoPhoto}
                squad={[{ _id: 'p1', name: 'Solo Player', role: 'Bowler', soldPrice: 100 }]}
                onClose={() => {}}
            />
        );
        expect(singleHtml).toContain('team-modal__columns--single');
        expect(singleHtml).not.toContain('team-modal__col--right');
    });
});
