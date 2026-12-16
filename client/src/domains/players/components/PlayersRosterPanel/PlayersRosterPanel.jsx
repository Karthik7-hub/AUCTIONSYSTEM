import React, { memo } from 'react';
import { Users } from 'lucide-react';
import { PlayerSilhouette, PlayerAvatar, isBase64ImageUrl } from '@domains/players';
import { getTeamCardTheme } from '@domains/teams';
import usePlayersPanel from './hooks/usePlayersPanel';
import './PlayersPanel.css';

function CricketRoleIcon({ role = '', className = '' }) {
    const norm = String(role || '').toUpperCase();

    if (norm.includes('BAT')) {
        return (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
                <path d="M15.5 3.5l5 5-8.8 8.8a2 2 0 0 1-2.8 0l-2.2-2.2a2 2 0 0 1 0-2.8L15.5 3.5z" />
                <path d="M6.7 17.3L3.5 20.5" />
            </svg>
        );
    }

    if (norm.includes('KEEP') || norm.includes('WICKET')) {
        return (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
                <path d="M7 5v15M12 5v15M17 5v15" />
                <path d="M6.5 5h4.5M13 5h4.5" />
            </svg>
        );
    }

    // Default / Bowler / All Rounder: cricket ball with diagonal seam
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M7.2 6.8c2.4 2.4 4.1 6.1 4.2 10.4" strokeDasharray="2.2 2" />
            <path d="M12.6 6.8c.1 4.3 1.8 8 4.2 10.4" strokeDasharray="2.2 2" />
        </svg>
    );
}

const getPlayerCardVisuals = (player, soldToTeam, isLive, isLivePaused, liveBid) => {
    if (isLive) {
        return {
            statusKey: 'live',
            statusLabel: isLivePaused ? 'PAUSED' : 'LIVE BID',
            priceLabel: 'Current bid',
            displayPrice: liveBid || player.basePrice || 0,
            themeVars: getTeamCardTheme('#eab308')
        };
    }

    if (player.isSold) {
        return {
            statusKey: 'sold',
            statusLabel: soldToTeam?.name || 'SOLD',
            priceLabel: 'Sold price',
            displayPrice: player.soldPrice || 0,
            themeVars: getTeamCardTheme(soldToTeam?.color || '#22c55e')
        };
    }

    if (player.isUnsold) {
        return {
            statusKey: 'unsold',
            statusLabel: 'UNSOLD',
            priceLabel: 'Base price',
            displayPrice: player.basePrice || 0,
            themeVars: getTeamCardTheme('#881337')
        };
    }

    return {
        statusKey: 'open',
        statusLabel: 'OPEN',
        priceLabel: 'Base price',
        displayPrice: player.basePrice || 0,
        themeVars: getTeamCardTheme('#1d4ed8')
    };
};

const PlayerRosterCard = memo(function PlayerRosterCard({ player, soldToTeam, isLive, isLivePaused, liveBid }) {
    const hasPhotoUrl = Boolean(player.photoUrl && !isBase64ImageUrl(player.photoUrl));
    const { statusKey, statusLabel, priceLabel, displayPrice, themeVars } =
        getPlayerCardVisuals(player, soldToTeam, isLive, isLivePaused, liveBid);

    return (
        <div
            className={`player-item-card player-item-card--${statusKey} ${hasPhotoUrl ? 'player-item-card--with-photo' : ''}`}
            style={themeVars}
        >
            {/* Upper Hero Zone: Team/Status Gradient, Diagonal Graphics, Silhouette, Left Info & Right Rectangular Photo */}
            <div className="player-item-card__hero">
                <div className="player-card__silhouette-wrapper" aria-hidden="true">
                    <PlayerSilhouette role={player.role} />
                </div>

                <div className="viewer-pool-card-header">
                    {player.category && (
                        <div className="viewer-pool-card-header-badge">
                            <span>{player.category}</span>
                        </div>
                    )}
                    <h3 className="viewer-pool-card-title" title={player.name}>
                        {player.name}
                    </h3>
                    {player.role && (
                        <div className="player-pool-role-row">
                            <CricketRoleIcon role={player.role} className="player-pool-role-icon" />
                            <span>{player.role}</span>
                        </div>
                    )}
                </div>

                <PlayerAvatar
                    player={player}
                    size="card-rect"
                    shape="rect"
                    ring="soft"
                    fallbackMode="silhouette"
                    enablePreview={true}
                />
            </div>

            {/* Lower Footer Strip: Status Pill & Price */}
            <div className="viewer-pool-card-footer">
                <div className={`player-pool-status-badge player-pool-status-badge--${statusKey}`}>
                    <span className="player-pool-status-dot" aria-hidden="true" />
                    <span className="player-pool-status-text" title={statusLabel}>{statusLabel}</span>
                </div>
                <div className="viewer-pool-price-group">
                    <span className="viewer-pool-price-label">{priceLabel}</span>
                    <span className={`viewer-pool-card-price viewer-pool-card-price--${statusKey}`}>
                        ₹{Number(displayPrice || 0).toLocaleString('en-IN')}L
                    </span>
                </div>
            </div>
        </div>
    );
});

export default function PlayersRosterPanel({ players, config, teamMap, liveState }) {
    const {
        viewStatus,
        setViewStatus,
        selectedCategory,
        setSelectedCategory,
        categoriesList,
        filteredPlayers
    } = usePlayersPanel(players, config);

    const activeLiveId = (liveState?.status === 'ACTIVE' || liveState?.status === 'PAUSED')
        ? String(liveState?.currentPlayerId || '')
        : '';
    const isLivePaused = liveState?.status === 'PAUSED';
    const liveBid = liveState?.currentBid || 0;

    return (
        <div className="players">
            <div className="viewer-pool-sticky-header">
                <div className="nav-tabs players__tabs">
                    {['ALL', 'OPEN', 'SOLD', 'UNSOLD'].map(status => (
                        <button
                            key={status}
                            onClick={() => setViewStatus(status)}
                            className={`nav-tab-btn ${viewStatus === status ? 'nav-tab-btn-active' : ''} players__tab-btn`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
                <div className="filters-strip players__filters">
                    {categoriesList.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`filter-btn ${selectedCategory === cat ? 'filter-btn-active' : ''}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {filteredPlayers.length === 0 ? (
                <div className="landing-empty-container players__empty-card">
                    <div className="landing-empty-icon-bg">
                        <Users className="w-6 h-6" />
                    </div>
                    <h3 className="landing-empty-title">
                        {viewStatus === 'ALL'
                            ? 'No Players Found'
                            : viewStatus === 'OPEN'
                                ? 'No Open Players'
                                : viewStatus === 'SOLD'
                                    ? 'No Sold Players'
                                    : 'No Unsold Players'}
                    </h3>
                    <p className="landing-empty-subtitle">
                        {viewStatus === 'OPEN'
                            ? 'All players have been sold or marked unsold. Switch to "ALL" to see everyone.'
                            : 'No players match the current filter.'}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 grid-cols-md-2 grid-cols-lg-4 gap-4">
                    {filteredPlayers.map(p => {
                        const isLive = activeLiveId !== '' && String(p._id) === activeLiveId;
                        return (
                            <PlayerRosterCard
                                key={p._id}
                                player={p}
                                soldToTeam={p.isSold ? teamMap?.get?.(p.soldTo) : null}
                                isLive={isLive}
                                isLivePaused={isLive && isLivePaused}
                                liveBid={isLive ? liveBid : 0}
                            />
                        );
                    })}
                </div>
            )}
        </div>
    );
}
