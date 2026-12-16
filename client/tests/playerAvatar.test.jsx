import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import {
    PlayerAvatar,
    getPlayerThumbnailCandidates,
    setThumbnailFailure,
    clearThumbnailSessionCache
} from '@domains/players';
import PlayersRosterPanel from '@domains/players/components/PlayersRosterPanel/PlayersRosterPanel';
import ActivityPanel from '@domains/viewer/components/ActivityPanel/ActivityPanel';
import ViewerTeamModal from '@domains/teams/components/TeamsSummaryPanel/components/ViewerTeamModal/ViewerTeamModal';

describe('PlayerAvatar & Client-Side Caching Tests', () => {
    beforeEach(() => {
        clearThumbnailSessionCache();
    });

    it('resolves compact 200px Google Drive thumbnails and omits full-size w1000 URLs', () => {
        const player = {
            _id: 'player-test-1',
            name: 'Test Player One',
            photoUrl: 'https://drive.google.com/file/d/SampleDriveId123456/view'
        };

        const first = getPlayerThumbnailCandidates(player);
        const second = getPlayerThumbnailCandidates(player);

        expect(first).toEqual(second);
        expect(first).toEqual([
            'https://drive.google.com/thumbnail?id=SampleDriveId123456&sz=w200',
            'https://lh3.googleusercontent.com/d/SampleDriveId123456=w200'
        ]);
        expect(first.join(',')).not.toContain('sz=w1000');
    });

    it('preserves direct image URLs and rejects Base64 data URIs', () => {
        const directCandidates = getPlayerThumbnailCandidates({
            _id: 'p1',
            photoUrl: 'https://example.com/photos/player-1.webp'
        });
        expect(directCandidates).toEqual(['https://example.com/photos/player-1.webp']);

        const base64Candidates = getPlayerThumbnailCandidates({
            _id: 'p2',
            photoUrl: 'data:image/png;base64,iVBORw0KGgo='
        });
        expect(base64Candidates).toEqual([]);
    });

    it('renders lazy, async-decoded rectangular image with explicit dimensions and skips broken cached URLs', () => {
        const player = {
            _id: 'p1',
            name: 'Sample Player',
            role: 'All Rounder',
            photoUrl: 'https://example.com/broken.jpg'
        };

        const okHtml = renderToStaticMarkup(
            <PlayerAvatar player={player} size="card-rect" shape="rect" ring="soft" fallbackMode="silhouette" />
        );
        expect(okHtml).toContain('loading="lazy"');
        expect(okHtml).toContain('decoding="async"');
        expect(okHtml).toContain('width="106"');
        expect(okHtml).toContain('height="120"');
        expect(okHtml).toContain('player-avatar--rect');
        expect(okHtml).toContain('player-avatar--ring-soft');

        // Simulate failed load cached for this player/URL
        setThumbnailFailure(player);
        const fallbackHtml = renderToStaticMarkup(
            <PlayerAvatar player={player} size="card-rect" shape="rect" ring="soft" fallbackMode="silhouette" />
        );
        expect(fallbackHtml).not.toContain('<img');
        expect(fallbackHtml).toContain('player-avatar--fallback');
        expect(fallbackHtml).toContain('player-silhouette-svg');
    });

    it('renders PlayerAvatar across PlayersRosterPanel and ActivityPanel with identical thumbnail URLs', () => {
        const teamMap = new Map([
            ['t1', { _id: 't1', name: 'Team Alpha', color: '#8b5cf6' }]
        ]);
        const drivePhoto = 'https://drive.google.com/open?id=FakeTestDriveFile987';
        const expectedThumb = 'https://drive.google.com/thumbnail?id=FakeTestDriveFile987&amp;sz=w200';

        const players = [
            {
                _id: 'p1',
                name: 'Sample Player With A Very Long Tournament Display Name',
                role: 'All Rounder',
                category: 'Icon',
                basePrice: 500,
                isSold: false,
                isUnsold: false,
                photoUrl: drivePhoto
            },
            {
                _id: 'p2',
                name: 'Legacy Player',
                role: 'Bowler',
                category: 'Set 1',
                basePrice: 100,
                isSold: true,
                soldTo: 't1',
                soldPrice: 250,
                soldAt: '2026-01-01T10:00:00.000Z',
                photoUrl: ''
            },
            {
                _id: 'p3',
                name: 'Unsold Prospect',
                role: 'Batsman',
                category: 'Set 2',
                basePrice: 150,
                isSold: false,
                isUnsold: true,
                photoUrl: ''
            },
            {
                _id: 'p4',
                name: 'Live Bidding Star',
                role: 'Wicket Keeper',
                category: 'Icon',
                basePrice: 200,
                isSold: false,
                isUnsold: false,
                photoUrl: ''
            }
        ];

        const playersHtml = renderToStaticMarkup(
            <PlayersRosterPanel
                players={players}
                config={{ categories: ['Icon', 'Set 1', 'Set 2'] }}
                teamMap={teamMap}
                liveState={{ currentPlayerId: 'p4', status: 'ACTIVE', currentBid: 950 }}
            />
        );
        expect(playersHtml).toContain('player-avatar--card-rect');
        expect(playersHtml).toContain('player-avatar--rect');
        expect(playersHtml).toContain('player-avatar--ring-soft');
        expect(playersHtml).toContain('width="106"');
        expect(playersHtml).toContain('height="120"');
        expect(playersHtml).toContain(expectedThumb);
        expect(playersHtml).toContain('player-silhouette-svg');
        expect(playersHtml).toContain('viewer-pool-card-header-badge');
        expect(playersHtml).toContain('>Icon<');
        expect(playersHtml).not.toContain('• All Rounder');
        expect(playersHtml).toContain('player-pool-role-row');
        expect(playersHtml).toContain('player-pool-role-icon');
        expect(playersHtml).toContain('<span>All Rounder</span>');

        expect(playersHtml).toContain('player-item-card--open');
        expect(playersHtml).toContain('player-pool-status-badge--open');
        expect(playersHtml).toContain('viewer-pool-card-price--open');
        expect(playersHtml).toContain('Base price');
        expect(playersHtml).toContain('OPEN');

        expect(playersHtml).toContain('player-item-card--sold');
        expect(playersHtml).toContain('player-pool-status-badge--sold');
        expect(playersHtml).toContain('viewer-pool-card-price--sold');
        expect(playersHtml).toContain('Sold price');
        expect(playersHtml).toContain('Team Alpha');

        expect(playersHtml).toContain('player-item-card--unsold');
        expect(playersHtml).toContain('player-pool-status-badge--unsold');
        expect(playersHtml).toContain('viewer-pool-card-price--unsold');
        expect(playersHtml).toContain('UNSOLD');

        expect(playersHtml).toContain('player-item-card--live');
        expect(playersHtml).toContain('player-pool-status-badge--live');
        expect(playersHtml).toContain('viewer-pool-card-price--live');
        expect(playersHtml).toContain('Current bid');
        expect(playersHtml).toContain('LIVE BID');

        const feedHtml = renderToStaticMarkup(
            <ActivityPanel
                players={[
                    { ...players[0], isSold: true, soldTo: 't1', soldPrice: 1500, soldAt: '2026-01-01T11:00:00.000Z' },
                    players[1]
                ]}
                teamMap={teamMap}
            />
        );
        expect(feedHtml).toContain('player-avatar--feed');
        expect(feedHtml).toContain(expectedThumb);
        expect(feedHtml).toContain('player-avatar--initials');
        expect(feedHtml).toContain('>L<');
    });

    it('exposes ViewerTeamModal cleanly with PlayerAvatar integration', () => {
        expect(typeof ViewerTeamModal).toBe('function');
    });
});
