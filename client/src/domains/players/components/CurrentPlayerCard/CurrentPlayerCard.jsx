import React from 'react';
import { User, Clock } from 'lucide-react';
import Badge from '@shared/components/Badge';
import { getContrastColor } from '@domains/teams';
import PlayerPhoto from '../PlayerPhoto/PlayerPhoto';
import './CurrentPlayer.css';

export default function CurrentPlayerCard({ currentPlayer, liveState, teams }) {
    if (!currentPlayer) return null;

    const leadingTeam = teams.find(t => t._id === liveState.leadingTeamId);
    const leaderContrastColor = leadingTeam ? getContrastColor(leadingTeam.color) : '#ffffff';
    const isLiveBid = !!liveState.leadingTeamId && liveState.currentBid > 0;

    return (
        <div className="player-card">
            <div className="player-card__profile">
                <PlayerPhoto
                    player={currentPlayer}
                    variant="auctioneer"
                    allowExpand={false}
                    fallback={
                        <div className="player-card__avatar">
                            <User className="w-6 h-6 player-card__avatar-icon" />
                        </div>
                    }
                />
                <div className="player-card__details">
                    <h1 className="player-card__name">{currentPlayer.name}</h1>
                    <div className="player-card__meta">
                        <Badge>{currentPlayer.role}</Badge>
                        <Badge>{currentPlayer.category}</Badge>
                        <Badge variant="info">Base: ₹{currentPlayer.basePrice}L</Badge>
                    </div>
                </div>
            </div>

            {/* Right: Premium Live Bid Showcase Pod */}
            <div className="player-card__showcase">
                {/* Current Bid Display */}
                <div className="player-card__bid-section">
                    <div className="player-card__live-indicator">
                        <span className={`player-card__pulse-dot ${isLiveBid ? 'active' : ''}`} />
                        <span className="player-card__section-label">
                            {isLiveBid ? 'CURRENT BID' : 'OPENING BID'}
                        </span>
                    </div>
                    <div className="player-card__price-tag">
                        <span className="player-card__currency-symbol">₹</span>
                        <span className="player-card__price-value">
                            {liveState.currentBid || currentPlayer.basePrice}
                        </span>
                        <span className="player-card__lakh-unit">L</span>
                    </div>
                </div>

                {/* Vertical Divider */}
                <div className="player-card__showcase-divider" />

                {/* Leading Bidder Section */}
                <div className="player-card__leader-section">
                    <div className="player-card__leader-header">
                        <span className="player-card__section-label">HOLDING BID</span>
                    </div>

                    {leadingTeam ? (
                        <div className="player-card__leader-pill">
                            <div
                                className="player-card__team-badge"
                                style={{
                                    backgroundColor: leadingTeam.color || '#3b82f6',
                                    color: leaderContrastColor
                                }}
                            >
                                {leadingTeam.name ? leadingTeam.name.charAt(0).toUpperCase() : 'T'}
                            </div>
                            <span className="player-card__team-name" title={leadingTeam.name}>
                                {leadingTeam.name}
                            </span>
                        </div>
                    ) : (
                        <div className="player-card__awaiting-pill">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Awaiting First Bid</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
