import React from 'react';
import { User } from 'lucide-react';
import Badge from '@shared/components/Badge';
import './CurrentPlayer.css';

export default function CurrentPlayerCard({ currentPlayer, liveState, teams }) {
    if (!currentPlayer) return null;

    const leadingTeam = teams.find(t => t._id === liveState.leadingTeamId);

    return (
        <div className="player-card">
            <div className="player-card__profile">
                <div className="player-card__avatar">
                    <User className="w-6 h-6 player-card__avatar-icon" />
                </div>
                <div className="player-card__details">
                    <h1 className="player-card__name">{currentPlayer.name}</h1>
                    <div className="player-card__meta">
                        <Badge>{currentPlayer.role}</Badge>
                        <Badge>{currentPlayer.category}</Badge>
                        <Badge variant="info">Base: ₹{currentPlayer.basePrice}L</Badge>
                    </div>
                </div>
            </div>

            <div className="player-card__bidding">
                <div className="player-card__bid-amount">
                    ₹{liveState.currentBid || currentPlayer.basePrice}L
                </div>
                <div className="player-card__bid-status">
                    {leadingTeam ? (
                        <div className="player-card__leading-team">
                            <span className="player-card__leading-label">Leading:</span>
                            <span className="player-card__leading-name">{leadingTeam.name}</span>
                        </div>
                    ) : (
                        <span className="player-card__no-bids">Awaiting First Bid</span>
                    )}
                </div>
            </div>
        </div>
    );
}
